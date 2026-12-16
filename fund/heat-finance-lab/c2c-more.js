/* The Heat Finance Lab: the committee, AI register and memo panels, loaded with the review rules when a reader opens one of those tabs. */
(function () {
  "use strict";
  window.C2C_MORE = function (S, D, R, L, C, esc, F, CASE, results, ctx, stamp, head, summary) {
    function aiFields() {
      var h = head(results()), c = CASE();
      return ["Project: " + (c ? c.short : "own project"), "Decision: " + ((S.doc.memo || {}).decision || S.doc.decision || "not written"), h.ok ? summary(h).replace(/<[^>]+>/g, "") : "results not available", "Inputs: " + S.doc.inputs.map(function (i) { return (i.label || i.id) + " " + (i.value === null ? "blank" : i.value) + " " + i.unit; }).join("; ")].join(". ");
    }
    return {
      committee: function () {
        var fired = R.triggers(S.doc, S.scen, ctx()), P = D.perspectives;
        if (!S.persp) { S.persp = P.filter(function (p) { return R.asks(p, fired).live.length; }).map(function (p) { return p.id; }).slice(0, 5); var k = 0; while (S.persp.length < 3 && k < P.length) { if (S.persp.indexOf(P[k].id) < 0) S.persp.push(P[k].id); k++; } }
        var loop = function (id) { return D.loops.filter(function (l) { return l.id === id; })[0]; };
        var cards = P.filter(function (p) { return S.persp.indexOf(p.id) >= 0; }).map(function (p) {
          var a = R.asks(p, fired);
          return '<div class="cs-card"><h3>' + esc(p.title) + '</h3><p class="c2c-hint">' + esc(p.right) + "</p>" + a.live.map(function (id) { var f = fired.filter(function (x) { return x.id === id; })[0], l = loop(id); return '<div class="cs-note cs-note--watch"><p class="cs-note__label">' + esc(l ? l.trigger : id) + "</p><p>" + esc(f.why) + "</p>" + (l ? "<p><strong>" + esc(l.question) + "</strong></p>" : "") + '<button type="button" class="c2c-btn" data-act="log" data-p="' + esc(p.id) + '" data-t="' + esc(id) + '">Log this challenge</button></div>'; }).join("") +
            "<ol>" + a.questions.map(function (q, k) { return "<li>" + esc(q) + ' <button type="button" class="c2c-btn" data-act="logq" data-p="' + esc(p.id) + '" data-q="' + k + '">Log</button></li>'; }).join("") + "</ol><p class=\"c2c-hint\">Accepts as evidence: " + esc(p.accepts) + "</p></div>";
        }).join("");
        var log = (S.doc.challenges || []).map(function (x, k) {
          var l = loop(x.trigger), res = l ? l.resolution : [];
          return '<div class="c2c-chal"><p class="c2c-label">' + esc((P.filter(function (p) { return p.id === x.perspective; })[0] || {}).title || x.perspective) + " · " + esc(D.kinds[x.kind] || D.kinds.simulated) + "</p><p><strong>" + esc(x.question) + "</strong></p>" +
            '<div class="c2c-inputs"><label>Answer<textarea data-ch="' + k + '" data-f="answer">' + esc(x.answer || "") + '</textarea></label><label>Evidence<textarea data-ch="' + k + '" data-f="evidence">' + esc(x.evidence || "") + "</textarea></label></div>" +
            '<p class="c2c-row"><label class="c2c-field">Resolution <select data-ch="' + k + '" data-f="resolution"><option value="">Not yet</option>' + res.concat(["Revise the design", "Record as a condition", "Accept the risk and say why"]).map(function (o) { return "<option" + (o === x.resolution ? " selected" : "") + ">" + esc(o) + "</option>"; }).join("") + '</select></label><label class="c2c-field">Status <select data-ch="' + k + '" data-f="status">' + ["open", "answered", "accepted risk", "closed"].map(function (o) { return "<option" + (o === x.status ? " selected" : "") + ">" + o + "</option>"; }).join("") + '</select></label><label class="c2c-field">Kind <select data-ch="' + k + '" data-f="kind">' + Object.keys(D.kinds).map(function (o) { return '<option value="' + o + '"' + (o === x.kind ? " selected" : "") + ">" + esc(D.kinds[o]) + "</option>"; }).join("") + '</select></label><label class="c2c-field">Owner (a role) <input data-ch="' + k + '" data-f="role" value="' + esc(x.role || "") + '"></label><label class="c2c-field">Due <input type="date" data-ch="' + k + '" data-f="due" value="' + esc(x.due || "") + '"></label></p></div>';
        }).join("");
        var open = (S.doc.challenges || []).filter(function (x) { return x.status === "open"; }).length;
        return "<h2>Committee rehearsal</h2><p class=\"c2c-hint\">Choose three to five perspectives. Each asks its questions, and a rule highlights where the project shows its trigger. This is a rehearsal, not anyone's decision, and it never stands in for the people affected.</p>" +
          '<fieldset class="c2c-persp-pick"><legend class="visually-hidden">Perspectives</legend>' + P.map(function (p) { return '<label class="c2c-opt"><input type="checkbox" data-persp="' + esc(p.id) + '"' + (S.persp.indexOf(p.id) >= 0 ? " checked" : "") + "> " + esc(p.title) + "</label>"; }).join("") + "</fieldset>" +
          (fired.length ? '<p class="c2c-hint">' + fired.length + " trigger" + (fired.length > 1 ? "s" : "") + " in this scenario.</p>" : '<p class="c2c-hint">No rule fires in this scenario. The questions still stand.</p>') +
          '<div class="c2c-grid">' + cards + "</div><h2>Challenge log</h2>" + (log || '<p class="c2c-hint">Nothing logged yet.</p>') + (log ? '<p class="c2c-hint">' + open + " open.</p>" : "");
      },
      ai: function () {
        var t = D.ai.templates, d = S.aiDraft || { tpl: t[0].id, focus: "", text: "" };
        var fields = aiFields(), tp = t.filter(function (x) { return x.id === d.tpl; })[0] || t[0], prompt = tp.text.replace("{fields}", fields).replace("{focus}", d.focus || "the main assumptions");
        var reg = (S.doc.ai || []).map(function (x, k) {
          return '<div class="c2c-chal"><p class="c2c-label">' + esc(x.task) + " · " + esc(x.date) + " · " + esc(x.status || "unresolved") + "</p><p class=\"c2c-hint\">Output excerpt (untrusted until checked):</p><p>" + esc(x.excerpt) + "</p>" +
            '<div class="c2c-inputs">' + [["claim", "Claim or cell"], ["source", "Original source"], ["check", "Independent check"], ["reviewer", "Reviewer role"], ["correction", "Correction"], ["reason", "Reason"]].map(function (f) { return "<label>" + f[1] + '<input data-ai="' + k + '" data-f="' + f[0] + '" value="' + esc(x[f[0]] || "") + '"></label>'; }).join("") +
            '<label>Status<select data-ai="' + k + '" data-f="status">' + ["unresolved", "accepted", "rejected"].map(function (o) { return "<option" + (o === (x.status || "unresolved") ? " selected" : "") + ">" + o + "</option>"; }).join("") + "</select></label></div>" + (x.status === "accepted" && !(x.source && x.check) ? '<p class="c2c-na">Accepted without an original source and an independent check; the committee will ask.</p>' : "") + (x.status === "rejected" ? '<p class="c2c-hint">Rejected: left out of the memo and the pitch, kept in the register.</p>' : "") + "</div>";
        }).join("");
        return "<h2>An optional AI challenge</h2><p class=\"c2c-hint\">" + esc(D.ai.intro) + "</p><div class=\"cs-note cs-note--watch\"><p class=\"cs-note__label\">Before you copy anything</p><p>" + esc(D.ai.warning) + "</p></div>" +
          '<p class="c2c-row"><label class="c2c-field">Template <select id="ai-tpl">' + t.map(function (x) { return '<option value="' + x.id + '"' + (x.id === tp.id ? " selected" : "") + ">" + esc(x.title) + "</option>"; }).join("") + '</select></label><label class="c2c-field">Focus <input id="ai-focus" value="' + esc(d.focus) + '" placeholder="the main assumptions"></label></p>' +
          '<label class="c2c-field">Prompt to copy (redacted: no names, places or contacts) <textarea id="ai-prompt" readonly rows="6">' + esc(prompt) + '</textarea></label><p class="c2c-row"><button type="button" class="c2c-btn" data-act="ai-copy">Copy the prompt</button></p>' +
          '<label class="c2c-field">Paste the answer here. It is shown as plain text and treated as unverified. <textarea id="ai-paste" rows="5">' + esc(d.text) + '</textarea></label><p class="c2c-row"><button type="button" class="c2c-btn" data-act="ai-add">Add to the verification register</button></p>' +
          "<p class=\"c2c-hint\">" + esc(D.ai.noAi) + "</p><h2>Verification register</h2>" + (reg || '<p class="c2c-hint">Nothing recorded.</p>');
      },
      memo: function () {
        var m = S.doc.memo || {}, c = CASE(), cur = stamp(S.doc), r = results(), fired = R.triggers(S.doc, S.scen, ctx());
        var st = m.state === "reviewed" && m.reviewer_role && m.review_date ? "reviewed" : m.state === "checked" && m.stamp === cur ? "checked" : "draft";
        var secs = D.memo.filter(function (s) { return !s.auto; }).map(function (s) { return '<div class="c2c-memo-sec"><label class="c2c-field">' + esc(s.title) + ' <small class="c2c-hint">(week ' + Number(s.week.slice(1)) + ')</small><textarea data-memo="' + esc(s.key) + '" rows="3"' + (c ? ' placeholder="Until you write your own, the files use the case\'s illustrative text."' : "") + ">" + esc(m[s.key] || "") + "</textarea></label></div>"; }).join("");
        var pf = ["Decision", "Funding request by source and timing", "Payer", "Service", "Evidence", "Distribution", "Binding risk", "Next commitment"].map(function (f) { var k = "p_" + f.toLowerCase().replace(/[^a-z0-9]+/g, "_"); return '<label class="c2c-field">' + esc(f) + '<textarea data-memo="' + k + '" rows="2">' + esc(m[k] || "") + "</textarea></label>"; }).join("");
        var dec = Object.keys(L.decisions).map(function (k) { return '<label class="c2c-opt"><input type="radio" name="c2c-dec" value="' + k + '"' + (S.doc.decisionChoice === k ? " checked" : "") + "> " + esc(L.decisions[k]) + "</label>"; }).join("");
        var canCheck = r.ok && !r.ev.missing.length;
        return "<h2>State</h2><p>" + esc(L.states[st]) + (m.stamp && m.stamp !== cur ? ' <span class="c2c-na">The inputs changed since the narrative was checked.</span>' : "") + "</p>" +
          "<ul class=\"he-list\"><li><strong>" + esc(L.states.draft) + ":</strong> what you have written.</li><li><strong>" + esc(L.states.checked) + ":</strong> every figure recalculated from the inputs with no blank input, recorded with a fingerprint of the inputs; any later change to an input clears it.</li><li><strong>" + esc(L.states.reviewed) + ":</strong> recorded by you after a person outside the team reviewed it, with their role and the date. Common Shade does not verify reviews.</li></ul>" +
          '<p class="c2c-row"><button type="button" class="c2c-btn" data-act="check"' + (canCheck ? "" : " disabled") + ">Mark as internally checked</button>" + (canCheck ? "" : ' <span class="c2c-hint">A blank input or an unavailable result has to be resolved first.</span>') + "</p>" +
          '<p class="c2c-row"><label class="c2c-field">Reviewer role <input data-memo="reviewer_role" value="' + esc(m.reviewer_role || "") + '" placeholder="for example, a municipal finance officer"></label><label class="c2c-field">Review date <input type="date" data-memo="review_date" value="' + esc(m.review_date || "") + '"></label><button type="button" class="c2c-btn" data-act="reviewed">Record the independent review</button></p>' +
          "<h2>Decision record</h2><fieldset class=\"c2c-choice\"><legend class=\"visually-hidden\">Decision</legend>" + dec + "</fieldset>" +
          '<div class="c2c-inputs"><label>Conditions<textarea data-memo="conditions" rows="3">' + esc(m.conditions || "") + '</textarea></label><label>Dissent recorded<textarea data-memo="dissent" rows="3">' + esc(m.dissent || "") + '</textarea></label><label>Decided by (a role)<input data-memo="decision_role" value="' + esc(m.decision_role || "") + '"></label><label>Date<input type="date" data-memo="decision_date" value="' + esc(m.decision_date || "") + '"></label></div>' +
          (fired.length ? '<p class="c2c-hint">Open triggers in this scenario: ' + esc(fired.map(function (f) { return f.id.replace(/-/g, " "); }).join(", ")) + ". A decision can still be recorded; the memo lists them.</p>" : "") +
          "<h2>Financing proposition</h2><p class=\"c2c-hint\">One page: the eight fields a funder reads first.</p>" + pf + "<h2>Investment memo</h2>" + secs;
      }
    };
  };
})();
