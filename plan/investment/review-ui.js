/* Common Shade: Assess a heat investment, the funding case review's screen (Phase 5.3) and the note's one-page funding
   case. Loaded before plan/investment/investment.js, and only by /plan/investment/review/ and /plan/investment/note/,
   so the other pages of the assessment stay light. investment.js calls window.CS_HIA_REVIEW_UI with what it shares (the
   rules, the definitions, the current assessment and its list helpers) and gets back the four functions it runs. */
(function () {
  "use strict";
  window.CS_HIA_REVIEW_UI = function (x) {
    var H = x.H, D = x.D, $ = x.$, st = x.st, esc = x.esc, status = x.status, KNOWN = x.KNOWN, listUI = x.listUI, addItem = x.addItem, nid = x.nid, ensure = x.ensure, touch = x.touch;
    var R = D.review || {};
    var opts = function (o, blank) { return (blank ? [["", blank]] : []).concat(Object.keys(o).filter(function (k) { return k !== ""; }).map(function (k) { return [k, o[k]]; })); };
    var RSTATE_O = H.RSTATES.map(function (s) { return [s, R.states[s]]; });
    function rvOptionSelect() {
      var sel = $("#rv-option"), a = st.cur; if (!sel) return; var v = a && a.review ? a.review.option : "";
      sel.innerHTML = "<option value=\"\">None chosen</option>" + (a ? a.options : []).map(function (o) { return "<option value=\"" + esc(o.id) + "\"" + (o.id === v ? " selected" : "") + ">" + esc(o.label || o.id) + "</option>"; }).join("");
    }
    function rvLists() {
      rvOptionSelect();
      var optIds = opts({}, "Any option").concat(((st.cur || {}).options || []).map(function (o) { return [o.id, o.label || o.id]; }));
      listUI($("#rv-pathways"), "review.pathways", [["option", "For which option", optIds], ["condition", "Heat condition"], ["func", "Function that has to keep working"], ["exposed", "What is exposed", opts(R.exposed, "Not recorded")], ["dependency", "Dependency (water, power, transport, staff, supplies)"],
        ["disruption", "Immediate disruption"], ["consequence", "Downstream consequence"], ["who", "Who bears it (a group or service)"], ["implication", "Financial or development implication", opts(R.implication)], ["evidence", "Evidence for this pathway"], ["state", "How sure is this?", RSTATE_O],
        ["control", "Protection in place"], ["controlState", "Has it been shown to work?", opts(R.control)], ["tested", "Last tested", "date"], ["sameInput", "The fallback depends on the same supply that fails", "check"], ["activate", "Who can activate it (a role)"],
        ["without", "Risk without protection", "text", 600], ["today", "Risk with today's measures", "text", 600], ["after", "Risk after the proposed changes", "text", 600],
        ["serious", "A serious interruption to an essential service is plausible", "check"], ["excluded", "Harm could fall on a group already excluded", "check"], ["critical", "This is a critical dependency", "check"],
        ["monitorBasis", "If monitored: on what basis"], ["monitorRole", "If monitored: which role watches it"], ["monitorDate", "If monitored: review date", "date"], ["judgement", "A reviewer's different judgement, if any"], ["judgementReason", "Why", "text", 600]], "Pathway", 12);
      listUI($("#rv-claims"), "review.claims", [["path", "Planning or after delivery", opts(R.claimPaths)], ["kind", "Enabling or own operations", opts(R.claimKinds)], ["indicator", "Indicator"], ["group", "Group"], ["period", "Period"], ["target", "Expected (target)"], ["projected", "Projected, and from what"], ["assumptions", "Assumptions", "text", 600],
        ["provided", "What was provided"], ["could", "Who could use it"], ["used", "Who actually used it"], ["changed", "What changed"], ["lasted", "How long it lasted"],
        ["bValue", "Baseline value"], ["bUnit", "Baseline unit"], ["bMeasure", "Baseline: what was measured"], ["bPlace", "Baseline: where"], ["bSeason", "Baseline: season"], ["bHours", "Baseline: hours"], ["bGroup", "Baseline: group"],
        ["oValue", "Observed value"], ["oUnit", "Observed unit"], ["oMeasure", "Observed: what was measured"], ["oPlace", "Observed: where"], ["oSeason", "Observed: season"], ["oHours", "Observed: hours"], ["oGroup", "Observed: group"],
        ["observed", "What was observed, in words", "text", 600], ["method", "How it was measured"], ["source", "Source"], ["reporter", "Whose account", opts(R.reporter)], ["limits", "What remains uncertain", "text", 600],
        ["control", "The team's influence over the result", opts(R.influence)], ["next", "What we will change", opts(R.nextDecision)], ["revisit", "When it is checked again"]], "Claim", 12);
      listUI($("#rv-costs"), "review.costs", [["view", "View", opts(R.views)], ["desc", "Cost line"], ["amount", "Amount"], ["currency", "Currency"], ["year", "Price year or period"], ["recur", "One-off or recurrent", [["one-off", "One-off"], ["recurrent", "Recurrent"]]], ["payer", "Who pays (a role or body)"],
        ["alloc", "Allocation", opts(R.alloc)], ["share", "Documented share, if shared (0 to 100)"], ["restUnrelated", "The rest of a shared line is unrelated, with a reason", "check"], ["reason", "Allocation reason"], ["ref", "Reference (a document or budget code)"], ["parent", "Part of another line (its id, such as k1)"], ["note", "Note"]], "Cost line", 60);
      listUI($("#rv-harms"), "review.harms", [["kind", "Concern", opts(R.harms)], ["source", "Where it comes from", opts(R.harmSource, "Not recorded")], ["group", "Who could be affected"], ["consequence", "Consequence", "text", 600], ["evidence", "Evidence"], ["mitigation", "Mitigation", "text", 600], ["role", "Role responsible"], ["deadline", "By when", "date"], ["residual", "What remains", "text", 600], ["state", "How sure is this?", RSTATE_O]], "Harm", 20);
      listUI($("#rv-actions"), "review.actions", [["change", "The change", "text", 600], ["pathways", "Pathways it answers (ids, such as w1)"], ["group", "Who it protects"], ["role", "Role responsible"], ["agreed", "Agreed by (a role)"], ["payer", "Who pays"],
        ["cost", "Linked cost line", [["", "None"]].concat((((st.cur || {}).review || {}).costs || []).map(function (c) { return [c.id, c.id + (c.desc ? ": " + c.desc : "")]; }))], ["due", "Due"], ["proof", "Proof it works (a test or record)"], ["indicator", "Indicator"], ["remaining", "What remains", "text", 600],
        ["status", "Status", H.ACT_STATUS.map(function (k) { return [k, R.actStatus[k]]; })], ["mark", "Mark", opts(R.marks)]], "Action", 30);
      listUI($("#rv-events"), "review.events", [["kind", "Drill or real event", [["drill", "Drill"], ["event", "Real event"]]], ["date", "Date", "date"], ["failed", "What failed", "text", 600], ["duration", "How long"], ["fallback", "What the fallback did"], ["corrective", "Corrective action", "text", 600], ["retest", "Retest", "date"]], "Record", 20);
      listUI($("#rv-agree"), "review.agree", [["asset", "Asset or service"], ["controller", "Who controls it"], ["beneficiary", "Who benefits"], ["bearer", "Who bears the cost"], ["authority", "Who can agree"], ["contribution", "Contribution asked"], ["status", "Status", opts(R.agreeStatus)], ["next", "Next conversation"], ["missing", "Evidence missing"], ["shift", "Cost or work moving to households or carers", "text", 600]], "Party", 12);
    }
    var L = function (k, m) { return (m || {})[k] || k; }, li = function (x) { return "<li>" + x + "</li>"; };
    var stateTag = function (s) { return " <span class=\"hia-tag\">" + esc(R.states[s] || R.states.unanswered) + "</span>"; };
    function costBlock(c) {
      var head = esc(L(c.view, R.views)) + ", " + (c.recur === "recurrent" ? "recurrent" : "one-off");
      if (c.state === "empty") return "";
      if (c.state === "withheld") return "<p><b>" + head + ":</b> " + esc(R.shareLabel) + " withheld.</p><ul class=\"he-list\">" + c.reasons.map(function (x) { return li(esc(x)); }).join("") + "</ul>";
      var f = function (v) { return esc(c.currency) + " " + v.toLocaleString("en", { minimumFractionDigits: 0, maximumFractionDigits: 2 }); };
      return "<p><b>" + head + " (" + esc(c.year || "price year not recorded") + "):</b> " + esc(R.shareLabel) + ": <b>" + c.share + "%</b> (" + f(c.documented) + " of " + f(c.total) + ").</p><ul class=\"he-list\">" + li("Not yet traced: " + f(c.unresolved) + (c.assumed ? ", of which " + f(c.assumed) + " is marked for heat protection without a reason and a reference" : "")) + li("Known to be unrelated: " + f(c.unrelated)) + "</ul>";
    }
    function costsOut(r) { var h = ""; H.VIEWS.forEach(function (v) { h += costBlock(H.traceCosts(r.costs, v, "one-off")) + costBlock(H.traceCosts(r.costs, v, "recurrent")); }); return h || "<p>" + esc(R.shareLabel) + ": not shown until cost lines are entered.</p>"; }
    function synthOut(r) {
      var s = H.synthesis(r), c = {}; s.clauses.forEach(function (x) { c[x.k] = x; });
      if (!s.clauses.length && !s.verify.length) return "<p>" + esc(R.synthesis.none) + "</p>";
      var p = [];
      if (c.change) p.push(esc(R.synthesis.we) + " " + esc(c.change.text) + (c.group ? " " + esc(R.synthesis.for) + " " + esc(c.group.text) : "") + (c.period ? " " + esc(R.synthesis.during) + " " + esc(c.period.text) : "") + ".");
      else if (c.group) p.push("For " + esc(c.group.text) + ": the change is not yet described.");
      if (c.adds) p.push(esc(R.synthesis.adds) + ": " + esc(c.adds.text) + ".");
      var v = s.verify.map(function (x) { return x.text ? esc(x.text) + stateTag(x.state) : esc(x.k.replace(/^chain-/, "the link: ")) + stateTag(x.state); });
      return (p.length ? "<p>" + p.join(" ") + "</p>" : "") + (v.length ? "<p>" + esc(R.synthesis.verify) + ":</p><ul class=\"he-list\">" + v.map(li).join("") + "</ul>" : "") + (s.edited ? "<p class=\"hia-hint\">The team's own wording: " + esc(s.edited) + "</p>" : "");
    }
    function pathOut(x, hz) {
      var rr = H.routeRisk(x, hz), steps = H.pathwaySteps(x), rs = H.riskStates(x);
      return "<div class=\"cs-row\"><p><b>" + esc(x.id) + ": " + esc(L(rr.route, R.routes)) + "</b></p><p>" + steps.map(function (s) { return s.missing ? "<i>" + esc(R.steps[s.k]) + ": missing</i>" : esc(s.text); }).join(" → ") + "</p>" +
        (rr.triggers.length ? "<ul class=\"he-list\">" + rr.triggers.map(function (t) { return li(esc(t)); }).join("") + "</ul>" : "") + (rr.questions.length ? "<p>To verify:</p><ul class=\"he-list\">" + rr.questions.map(function (t) { return li(esc(t)); }).join("") + "</ul>" : "") +
        (rs.afterNote ? "<p class=\"hia-hint\">" + esc(rs.afterNote) + "</p>" : "") + (rr.judgement ? "<p class=\"hia-hint\">A reviewer recorded a different judgement: " + esc(rr.judgement.text) + (rr.judgement.reason ? " (" + esc(rr.judgement.reason) + ")" : "") + ". The flags above stay.</p>" : "") + "</div>";
    }
    function reviewOut() {
      var a = st.cur, c = a ? H.clean(a, KNOWN) : null, r = c && c.review ? c.review : H.blankReview();
      var sb = $("#rv-start"); if (sb) { sb.hidden = false; sb.parentNode.hidden = false; sb.textContent = c && c.review && H.reviewStarted(c.review) ? R.cont : R.start; }
      var put = function (id, h) { var e = $(id); if (e) e.innerHTML = h; };
      put("#rv-quick", "<ul class=\"he-list\">" + H.quickNext(r).map(function (x) { return li(esc(x.next)); }).join("") + "</ul>");
      put("#rv-synth", synthOut(r));
      var rq = H.riskQuick(r); put("#rv-riskquick", rq.length ? "<p>Next:</p><ul class=\"he-list\">" + rq.map(function (x) { return li(esc(x.next)); }).join("") + "</ul>" : "<p>The four answers are in. Open the detailed view where an answer is uncertain or serious.</p>");
      var fl = H.boundaryFlags(r); put("#rv-flags", fl.length ? "<ul class=\"he-list\">" + fl.map(function (x) { return li(esc(x)); }).join("") + "</ul>" : "");
      put("#rv-risk", (r.pathways || []).map(function (p) { return pathOut(p, r.risk.hazard); }).join(""));
      put("#rv-claimout", (r.claims || []).map(function (cl) { var rd = H.claimRead(cl), ch = rd.change;
        return "<div class=\"cs-row\"><p><b>" + esc(cl.id) + (cl.indicator ? ": " + esc(cl.indicator) : "") + "</b> (" + esc(L(cl.path, R.claimPaths)) + ")</p><dl class=\"hia-dl\"><dt>" + esc(R.noteHeads.expected) + "</dt><dd>" + esc(rd.expected || "Not entered") + "</dd><dt>" + esc(R.noteHeads.observed) + "</dt><dd>" + (cl.path === "plan" ? "Not yet: planning stage." : ch.state === "ok" ? "Change of " + esc(String(Math.round(ch.value * 100) / 100)) + " " + esc(ch.unit) + (cl.observed ? ". " + esc(cl.observed) : "") : esc(cl.observed || "Not entered") + (ch.why ? " " + ch.why.map(esc).join(" ") : "")) + "</dd><dt>" + esc(R.noteHeads.uncertain) + "</dt><dd>" + esc(cl.limits || "Not entered") + (rd.outputOnly ? " Only outputs are recorded so far; what changed for people is not yet shown." : "") + "</dd><dt>" + esc(R.noteHeads.change) + "</dt><dd>" + esc(L(cl.next, R.nextDecision) || "Not chosen") + "</dd></dl></div>"; }).join(""));
      put("#rv-costout", costsOut(r));
      var t = H.fundingTalks(r), tf = H.timingFlags(r);
      put("#rv-talks", (t.shown.length ? "<p>Conversations to start with:</p><ul class=\"he-list\">" + t.shown.map(function (x) { return li("<b>" + esc(x.who) + "</b>: " + esc(x.reason) + (x.missing ? " Still needed: " + esc(x.missing) : "")); }).join("") + "</ul>" + (t.more.length ? "<p class=\"hia-hint\">" + t.more.length + " more once these are under way.</p>" : "") : "<p>" + esc(t.next) + "</p>") + (tf.length ? "<ul class=\"he-list\">" + tf.map(function (x) { return li(esc(x)); }).join("") + "</ul>" : ""));
      put("#rv-actout", (r.actions || []).length ? "<ul class=\"he-list\">" + r.actions.map(function (x) { var s = H.actionStatus(x); return li(esc(x.id) + ": " + esc(R.actStatus[s.status]) + (s.entered !== s.status ? " (entered as " + esc(R.actStatus[s.entered]) + "; " + s.notes.map(esc).join(" ") + ")" : "")); }).join("") + "</ul>" : "");
      var ag = H.agenda(r), lab = { decision: "Decision needed", attend: "Who attends", evidence: "Evidence to bring", obligation: "What continues after the first funding", agree: "Agreements still open" };
      put("#rv-agenda", "<h3 class=\"hia-h3\">Meeting agenda</h3><ol>" + ag.map(function (x) { return li("<b>" + esc(lab[x.k]) + "</b>: " + (x.list ? (x.list.length ? x.list.map(esc).join("; ") : "none recorded") : x.missing ? "not entered" : esc(x.text))); }).join("") + "</ol>");
    }
    function wireReview() {
      var sb = $("#rv-start"); if (sb) sb.onclick = function () { ensure(); if (!st.cur.review) { st.cur.review = H.blankReview(); touch(); } var f = $("#quick select, #quick input, #quick textarea"); if (f) f.focus(); };
      var bind = function (id, arr, max, make) { var b = $(id); if (b) { b.hidden = false; b.onclick = function () { ensure(); if (!st.cur.review) st.cur.review = H.blankReview(); addItem(arr, max, make); }; } };
      bind("#rv-add-pathway", "review.pathways", 12, function (l) { return { id: nid("w", l), state: "unanswered" }; });
      bind("#rv-add-claim", "review.claims", 12, function (l) { return { id: nid("m", l), path: "plan" }; });
      bind("#rv-add-cost", "review.costs", 60, function (l) { return { id: nid("k", l), view: "budget", recur: "one-off" }; });
      bind("#rv-add-harm", "review.harms", 20, function (l) { return { id: nid("h", l), state: "unanswered" }; });
      bind("#rv-add-action", "review.actions", 30, function (l) { return { id: nid("a", l), status: "proposed" }; });
      bind("#rv-add-event", "review.events", 20, function (l) { return { id: nid("e", l), kind: "drill" }; });
      bind("#rv-add-agree", "review.agree", 12, function (l) { return { id: nid("p", l) }; });
      var fb = $("#rv-funding"); if (fb) { fb.parentNode.hidden = false; fb.onclick = function () {
        var out = $("#rv-fundout"), plan; try { plan = JSON.parse(localStorage.getItem("bth-plan-v1") || "{}"); } catch (e) { out.innerHTML = "<p>The plan in this browser could not be read, so nothing was copied.</p>"; return; }
        var fr = Array.isArray(plan && plan.fundingReviews) ? plan.fundingReviews : [];
        if (!fr.length) { out.innerHTML = "<p>No funding routes are under review in your plan. <a href=\"/fund/\">Start with the cost you have to cover</a>.</p>"; return; }
        ensure(); if (!st.cur.review) st.cur.review = H.blankReview();
        st.cur.review.funding = { copied: today(), origin: "plan", rev: "", items: fr.slice(0, 10).map(function (x, i) { return { id: "f" + (i + 1), ref: String(x.id || "").slice(0, 160), title: String(x.costItem || x.routeKind || "").slice(0, 160), status: String(x.decision || "").slice(0, 160) }; }) };
        touch(); out.innerHTML = "<p>Copied " + st.cur.review.funding.items.length + " route" + (st.cur.review.funding.items.length === 1 ? "" : "s") + " under review, as a snapshot dated " + esc(today()) + ". A route under review is not an award.</p><ul class=\"he-list\">" + st.cur.review.funding.items.map(function (x) { return li(esc(x.title || x.ref) + (x.status ? " (" + esc(x.status) + ")" : "")); }).join("") + "</ul>";
      }; }
    }
    // the one-page funding case on the note, with annexes; built only from what the team entered
    function fcaseOut() {
      var box = $("#hia-fcase"); if (!box || !st.cur) return;
      var f = H.fundingCase(H.clean(st.cur, KNOWN)); if (f.blank) return;
      var h3 = function (t) { return "<h3 class=\"hia-h3\">" + esc(t) + "</h3>"; };
      var chain = f.chain.map(function (l) { return l.missing ? "<i>" + esc(L(l.k, R.chain.reduce(function (m, x) { m[x[0]] = x[1]; return m; }, {}))) + ": missing</i>" : esc(l.text) + stateTag(l.state); }).join(" → ");
      var costs = f.costs.map(function (p) { return costBlock(p[0]) + costBlock(p[1]); }).join("");
      box.innerHTML = "<div class=\"cs-card hia-notebody\">" + (f.stale ? "<p class=\"hia-warn\">The funding case changed after it was marked as reviewed.</p>" : "") + (f.selectionChanged ? "<p class=\"hia-warn\">The team's selected option differs from the option this review looks at.</p>" : "") +
        h3("The decision") + "<p>" + esc(f.decision || "Not entered.") + (f.kind ? " (" + esc(L(f.kind, R.kinds)) + ")" : "") + (f.option ? " Option: " + esc(f.option) + "." : "") + "</p>" +
        h3("The heat case") + "<p>" + chain + "</p>" + synthOut(st.cur.review ? H.clean(st.cur, KNOWN).review : H.blankReview()) +
        h3("The main risk to the service") + (f.priority ? pathOut(Object.assign({ id: f.priority.id }, (H.clean(st.cur, KNOWN).review.pathways || []).filter(function (p) { return p.id === f.priority.id; })[0]), H.clean(st.cur, KNOWN).review.risk.hazard) : "<p>No failure pathway recorded.</p>") +
        (f.flags.length ? "<ul class=\"he-list\">" + f.flags.map(function (x) { return li(esc(x)); }).join("") + "</ul>" : "") +
        h3("Costs") + (costs || "<p>" + esc(R.shareLabel) + ": not shown, no cost lines entered.</p>") +
        h3("After the first funding ends") + "<p>" + esc(L(f.after.status, R.after) || "Not recorded") + (f.after.successor ? ": " + esc(f.after.successor) : "") + (f.after.doc ? " (" + esc(f.after.doc) + ")" : "") + "</p>" +
        h3("Conversations to start") + (f.talks.shown.length ? "<ul class=\"he-list\">" + f.talks.shown.map(function (x) { return li(esc(x.who) + ": " + esc(x.reason)); }).join("") + "</ul>" : "<p>" + esc(f.talks.next) + "</p>") +
        (f.harms.length ? h3("Harms still open") + "<ul class=\"he-list\">" + f.harms.map(function (x) { return li(esc(L(x.kind, R.harms) || "A concern") + (x.group ? " (" + esc(x.group) + ")" : "") + (x.residual ? ": " + esc(x.residual) : "")); }).join("") + "</ul>" : "") +
        (f.gates.length ? "<p>Conditions not met or not known for this option: " + f.gates.length + ".</p>" : "") +
        h3("Where the decision stands") + "<p>" + esc(L(f.stage.at, R.stages) || "Stage not recorded") + ". " + esc(L(f.stage.outcome, R.outcomes) || "No outcome recorded") + ".</p>" +
        "<details class=\"hia-why\"><summary>Annex: every failure pathway</summary>" + (f.annex.length ? f.annex.map(function (x) { return pathOut(Object.assign({}, (H.clean(st.cur, KNOWN).review.pathways || []).filter(function (p) { return p.id === x.id; })[0]), H.clean(st.cur, KNOWN).review.risk.hazard); }).join("") : "<p>None recorded.</p>") + "</details>" +
        "<details class=\"hia-why\"><summary>Annex: impact claims</summary>" + (f.claims.length ? "<ul class=\"he-list\">" + f.claims.map(function (c) { return li(esc(c.id) + ": " + esc(c.c.indicator || "indicator not named") + ". " + esc(R.noteHeads.expected) + ": " + esc(c.read.expected || "not entered") + ". " + esc(R.noteHeads.observed) + ": " + (c.read.change.state === "ok" ? esc(String(Math.round(c.read.change.value * 100) / 100)) + " " + esc(c.read.change.unit) : esc(c.c.observed || "not yet")) + "."); }).join("") + "</ul>" : "<p>None recorded.</p>") + "</details>" +
        "<details class=\"hia-why\"><summary>Annex: actions</summary>" + (f.actions.length ? "<ul class=\"he-list\">" + f.actions.map(function (x) { return li(esc(x.change || x.id) + " (" + esc(x.role || "role not named") + "): " + esc(R.actStatus[x.read.status])); }).join("") + "</ul>" : "<p>None recorded.</p>") + "</details>" +
        "<p class=\"hia-hint\">" + esc(R.limits) + " Method version " + esc(f.method) + ".</p></div>";
    }

    return { rvLists: rvLists, reviewOut: reviewOut, wireReview: wireReview, fcaseOut: fcaseOut };
  };
}());
