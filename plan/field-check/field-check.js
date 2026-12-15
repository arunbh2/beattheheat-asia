/* Common Shade: What to check on the ground. (/plan/field-check/). The page script.
   Reads window.FC_DEF (written by tools/build-field-check.js) and window.CS_FC (plan/field-check/core.js).
   Answers live in memory while the page is open, and in this browser only when the reader presses Save
   (cs-field-check-v1). The address carries only ids from links on other pages (?place=, ?solution=, ?sector=),
   never anything typed. The hand-over loads /plan/investment/core.js only when a reader asks for a preview. */
(function () {
  "use strict";
  var D = window.FC_DEF, F = window.CS_FC;
  if (!D || !F) return;
  var $ = function (s, r) { return (r || document).querySelector(s); }, $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var esc = F.esc, W = D.words;
  var today = function () { var d = new Date(); return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2); };
  var uid = function (p) { return p + "-" + Date.now().toString(36) + Math.floor(Math.random() * 1e4).toString(36); };
  var st = { s: F.blank(uid("fc"), today()), n: 1, prepared: false, skipped: {} };
  var status = function (t) { var el = $("#fc-status"); if (el) el.textContent = t; };
  var whyText = function (w) { return w ? (w.src ? w.src.join("; ") : w.rule) : ""; };

  // ---------- storage: only on Save ----------
  function readRaw() { try { return localStorage.getItem(F.KEY); } catch (e) { return undefined; } }
  function load() {
    var raw = readRaw();
    if (raw === undefined) { status(W.blocked); return; }
    var r = F.readStore(raw);
    if (!r.ok) { status(r.why === "newer" ? W.newer : W.corrupt); return; }
    if (r.sheets.length && F.started(r.sheets[0])) { st.s = r.sheets[0]; st.prepared = !!(st.s.place.kind || st.s.group.id || st.s.decision); status("The field sheet saved on this device is open."); }
  }
  function save() {
    var raw = readRaw(); if (raw === undefined) { status(W.blocked); return; }
    var r = F.readStore(raw); if (!r.ok) { status(r.why === "newer" ? W.newer : W.corrupt); return; }
    st.s.updated = today();
    var list = r.sheets.filter(function (x) { return x.id !== st.s.id; }); list.unshift(F.clean(st.s));
    var text = F.writeStore(list);
    try { localStorage.setItem(F.KEY, text); } catch (e) { status(W.blocked); return; }
    status(localStorage.getItem(F.KEY) === text ? W.saved : W.blocked);
  }
  function clearAll() {
    if (!window.confirm(W.clearConfirm)) return;
    var raw = readRaw(); if (raw !== undefined) { var r = F.readStore(raw); if (r.ok) { var list = r.sheets.filter(function (x) { return x.id !== st.s.id; }); try { if (list.length) localStorage.setItem(F.KEY, F.writeStore(list)); else localStorage.removeItem(F.KEY); } catch (e) {} } }
    st = { s: F.blank(uid("fc"), today()), n: 1, prepared: false, skipped: {} }; formFrom(); render(); status(W.cleared);
  }

  // ---------- the three prompts ----------
  var form = $("#fc-start"); if (form) form.hidden = false;
  function subs() { var k = (form.querySelector("input[name=fc-where]:checked") || {}).value || ""; $$("[data-fc-for]", form).forEach(function (p) { p.hidden = p.getAttribute("data-fc-for") !== k; }); }
  function formFrom() {
    var s = st.s; if (!form) return;
    $$("input[name=fc-where]", form).forEach(function (r) { r.checked = r.value === s.place.kind; });
    $("#fc-city").value = s.place.kind === "city" ? s.place.id : ""; $("#fc-state").value = s.place.kind === "state" ? s.place.id : ""; $("#fc-setting").value = s.place.setting || "";
    $$("input[name=fc-group]", form).forEach(function (r) { r.checked = r.value === s.group.id; });
    $("#fc-glabel").value = s.group.label; $("#fc-gperiod").value = s.group.period;
    $$("input[name=fc-decision]", form).forEach(function (r) { r.checked = r.value === s.decision; });
    subs();
  }
  function formTo() {
    var s = st.s, k = (form.querySelector("input[name=fc-where]:checked") || {}).value || "", before = F.keyOf(s);
    var find = function (list, id) { return list.filter(function (x) { return x.id === id; })[0]; };
    s.place = { kind: k, id: "", setting: "", label: "" };
    if (k === "city") { var c = find(D.cities, $("#fc-city").value); if (c) { s.place.id = c.id; s.place.label = c.name + ", " + c.country; } else s.place.kind = ""; }
    if (k === "state") { var t = find(D.states, $("#fc-state").value); if (t) { s.place.id = t.id; s.place.label = t.name + ", India"; } else s.place.kind = ""; }
    if (k === "setting") { var v = $("#fc-setting").value; if (D.settings[v]) { s.place.setting = v; s.place.label = D.settings[v]; } else s.place.kind = ""; }
    if (k === "open") s.place.label = W.open;
    var g = (form.querySelector("input[name=fc-group]:checked") || {}).value || "";
    s.group = { id: g, label: F.str($("#fc-glabel").value, 160) || (D.groups[g] ? D.groups[g].label : ""), period: F.str($("#fc-gperiod").value, 160) || (D.groups[g] ? D.groups[g].period : "") };
    s.decision = (form.querySelector("input[name=fc-decision]:checked") || {}).value || "";
    s.pathway = ""; s.pathway = F.pathwayFor(s);
    if (before !== F.keyOf(s) && s.findings.length) status(D.after.stale);
  }
  if (form) {
    form.addEventListener("change", function (e) { if (e.target.name === "fc-where") subs(); });
    form.addEventListener("submit", function (e) { e.preventDefault(); formTo(); st.prepared = true; render(); var o = $("#fc-out h2"); if (o) { o.setAttribute("tabindex", "-1"); o.focus(); } });
  }

  // ---------- links from other pages: ids only ----------
  function fromLink() {
    var q = new URLSearchParams(location.search), p = q.get("place") || "", sol = q.get("solution") || "", sec = q.get("sector") || "", note = [];
    if (/^state-[a-z0-9-]{1,60}$/.test(p) && D.states.some(function (x) { return x.id === p.slice(6); })) { st.s.place = { kind: "state", id: p.slice(6), setting: "", label: "" }; }
    else if (/^[a-z0-9-]{1,40}$/.test(p) && D.cities.some(function (x) { return x.id === p; })) { st.s.place = { kind: "city", id: p, setting: "", label: "" }; }
    if (D.sectors[sec]) note.push(D.sectors[sec]);
    var hint = $("#fc-from");
    if (/^[A-Za-z0-9_-]{1,80}$/.test(sol)) {
      st.s.option.solution = sol; st.s.option.id = sol.toLowerCase().replace(/_/g, "-").slice(0, 63);
      fetch("/solutions/index.json").then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (j) {
        var it = (j.items || []).filter(function (x) { return x.id === sol; })[0];
        if (it) { st.s.option.label = it.n; hint.hidden = false; hint.textContent = "Option being considered: " + it.n + ". " + note.join(" "); }
      }).catch(function () { hint.hidden = false; hint.textContent = "The option's name could not be loaded; its id is kept: " + sol + "."; });
    }
    if (note.length && hint) { hint.hidden = false; hint.textContent = note.join(" "); }
    if (st.s.place.kind && form) { formFrom(); formTo(); }
  }

  // ---------- the result ----------
  function render() {
    var out = $("#fc-out"); if (!out) return;
    if (!st.prepared) { out.innerHTML = ""; renderAfter(); renderCosts(); renderNQ(); renderHandoff(); fillSheet(); return; }
    var s = st.s, p = F.prepare(s, D), path = D.pathways[p.pathway];
    var miss = p.missing.map(function (m) { return { place: "where", group: "who and when", decision: "the decision" }[m]; });
    var ind = path ? path.indicators : [];
    out.innerHTML = "<section class=\"cs-card fc-result\" aria-labelledby=\"fc-res-h\"><h2 id=\"fc-res-h\">" + esc(path ? path.label + ": " : "") + esc(W.first) + "</h2>" +
      "<dl class=\"fc-dl\"><div><dt>" + esc(W.place) + "</dt><dd>" + esc(s.place.label || W.open) + " <button type=\"button\" class=\"fc-link\" data-edit=\"0\">" + esc(W.edit) + "</button></dd></div>" +
      "<div><dt>" + esc(W.group) + "</dt><dd>" + esc([s.group.label, s.group.period].filter(Boolean).join(", ") || "Not answered yet") + " <button type=\"button\" class=\"fc-link\" data-edit=\"1\">" + esc(W.edit) + "</button></dd></div>" +
      "<div><dt>" + esc(W.decision) + "</dt><dd>" + esc(s.decision ? D.decisions[s.decision].label : "Not answered yet") + " <button type=\"button\" class=\"fc-link\" data-edit=\"2\">" + esc(W.edit) + "</button></dd></div>" +
      (s.option.label ? "<div><dt>Option</dt><dd>" + esc(s.option.label) + "</dd></div>" : "") + "</dl>" +
      (miss.length ? "<p class=\"fc-hint\">Not answered yet: " + esc(miss.join(", ")) + ". The questions below fit any place until you answer.</p>" : "") +
      "<p class=\"fc-first\">" + esc(p.first.text) + "</p><p class=\"fc-why\"><span class=\"fc-why__l\">" + esc(W.why) + ":</span> " + esc(whyText(p.first.why)) + "</p>" +
      "<h3>" + esc(W.questions) + "</h3><ol class=\"fc-qs\">" + p.questions.map(function (q) {
        var sk = st.skipped[q.id];
        return "<li data-q=\"" + esc(q.id) + "\"><p>" + esc(q.text) + "</p><p class=\"fc-why\"><span class=\"fc-why__l\">" + esc(W.why) + ":</span> " + esc(whyText(q.why)) + "</p>" +
          (sk ? "<p class=\"fc-hint\">Skipped. <button type=\"button\" class=\"fc-link\" data-unskip=\"" + esc(q.id) + "\">Bring it back</button></p>" :
          "<label class=\"fc-ans\">Notes for the visit (optional)<textarea rows=\"2\" maxlength=\"600\" data-ans=\"" + esc(q.id) + "\">" + esc(s.answers[q.id] || "") + "</textarea></label> <button type=\"button\" class=\"fc-link\" data-skip=\"" + esc(q.id) + "\">" + esc(W.skip) + "</button>") + "</li>"; }).join("") + "</ol>" +
      (path ? "<details class=\"fc-more\"><summary>" + esc(W.more) + "</summary><ul class=\"he-list\">" + path.more.map(function (m) { return "<li>" + esc(m.text) + (m.why ? " <span class=\"fc-src\">(" + esc(whyText(m.why)) + ")</span>" : "") + "</li>"; }).join("") + "</ul>" +
        (path.evidence ? "<div class=\"cs-note cs-note--limit\"><p class=\"cs-note__label\">" + esc(path.evidence.label) + "</p><ul class=\"he-list\">" + path.evidence.lines.map(function (l) { return "<li>" + esc(l.text) + " <span class=\"fc-src\">(" + esc(l.src) + ")</span></li>"; }).join("") + "</ul></div>" : "") + "</details>" : "") +
      "<div class=\"cs-note cs-note--watch\"><p class=\"cs-note__label\">" + esc(W.inclusion) + "</p><p>" + esc(p.inclusion.text) + "</p><p class=\"fc-why\"><span class=\"fc-why__l\">" + esc(W.why) + ":</span> " + esc(whyText(p.inclusion.why)) + "</p></div>" +
      (ind.length ? "<fieldset class=\"fc-ind\"><legend>" + esc(W.indicators) + "</legend>" + ind.map(function (id) { var d = D.indicators.filter(function (x) { return x.id === id; })[0]; return d ? "<label class=\"fc-opt\"><input type=\"checkbox\" data-ind=\"" + esc(id) + "\"" + (s.indicators.indexOf(id) >= 0 ? " checked" : "") + "> " + esc(d.name) + "</label>" : ""; }).join("") + "</fieldset>" : "") +
      (path ? "<p class=\"fc-never\"><strong>" + esc(W.never) + ":</strong> " + esc(path.never) + "</p>" : "") +
      "<label class=\"fc-ans\">" + esc(W.rationale) + " (optional)<textarea rows=\"2\" maxlength=\"600\" id=\"fc-rationale\">" + esc(s.rationale) + "</textarea></label>" +
      "<p class=\"fc-sub\"><label>Who is responsible <input id=\"fc-role\" maxlength=\"160\" autocomplete=\"off\" value=\"" + esc(s.role) + "\"></label> <label>Next date <input type=\"date\" id=\"fc-next\" value=\"" + esc(s.nextDate) + "\"></label></p>" +
      "<p class=\"fc-tools\"><a class=\"btn\" href=\"#sheet\">See the field sheet</a> <button type=\"button\" class=\"btn\" data-act=\"print\">" + esc(W.print) + "</button> <button type=\"button\" class=\"btn\" data-act=\"save\">" + esc(W.save) + "</button> <button type=\"button\" class=\"btn\" data-act=\"copy\">Copy as text</button> <button type=\"button\" class=\"btn\" data-act=\"clear\">" + esc(W.clear) + "</button></p></section>";
    renderAfter(); renderCosts(); renderNQ(); renderHandoff(); fillSheet();
  }
  document.addEventListener("click", function (e) {
    var t = e.target.closest ? e.target.closest("button") : null; if (!t) return;
    if (t.hasAttribute("data-edit")) { var fs = $$("fieldset", form)[+t.getAttribute("data-edit")]; if (fs) { fs.scrollIntoView({ block: "start" }); var i = fs.querySelector("input,select"); if (i) i.focus(); } }
    else if (t.hasAttribute("data-skip")) { st.skipped[t.getAttribute("data-skip")] = 1; render(); }
    else if (t.hasAttribute("data-unskip")) { delete st.skipped[t.getAttribute("data-unskip")]; render(); }
    else if (t.getAttribute("data-act") === "print" || t.id === "fc-print") { fillSheet(); window.print(); }
    else if (t.getAttribute("data-act") === "save") save();
    else if (t.getAttribute("data-act") === "clear") clearAll();
    else if (t.getAttribute("data-act") === "copy") { var txt = F.shareText(st.s, D, false); if (navigator.clipboard) navigator.clipboard.writeText(txt).then(function () { status("Copied, without your notes."); }, function () { status("This browser did not allow copying."); }); else status("This browser did not allow copying."); }
  });
  document.addEventListener("input", function (e) {
    var t = e.target, s = st.s;
    if (t.hasAttribute("data-ans")) { var v = F.str(t.value); if (v) s.answers[t.getAttribute("data-ans")] = v; else delete s.answers[t.getAttribute("data-ans")]; fillSheet(); }
    else if (t.id === "fc-rationale") s.rationale = F.str(t.value);
    else if (t.id === "fc-role") { s.role = F.str(t.value, 160); fillSheet(); }
    else if (t.id === "fc-next") { s.nextDate = /^\d{4}-\d{2}-\d{2}$/.test(t.value) ? t.value : ""; fillSheet(); }
    else if (t.hasAttribute("data-nq")) { var q = t.getAttribute("data-nq"), w = F.str(t.value); if (w) s.questions[q] = w; else delete s.questions[q]; }
  });
  document.addEventListener("change", function (e) {
    var t = e.target;
    if (t.hasAttribute("data-ind")) { var id = t.getAttribute("data-ind"); st.s.indicators = st.s.indicators.filter(function (x) { return x !== id; }).concat(t.checked ? [id] : []); }
    else if (t.id === "fc-lowink") document.documentElement.classList.toggle("fc-lowink", t.checked);
  });

  // ---------- the printed sheet ----------
  function fillSheet() {
    var s = st.s, p = F.prepare(s, D), qs = p.questions.filter(function (q) { return !st.skipped[q.id]; });
    var cur = F.review(s).current, pts = cur.filter(function (f) { return f.status === "contested"; });
    var src = []; [p.first].concat(qs).forEach(function (q) { if (q.why && q.why.src) q.why.src.forEach(function (x) { if (src.indexOf(x) < 0) src.push(x); }); });
    var vals = [s.place.label || W.open, [s.group.label, s.group.period].filter(Boolean).join(", "), s.decision ? D.decisions[s.decision].label + (s.option.label ? ": " + s.option.label : "") : "",
      p.first.text + " (" + whyText(p.first.why) + ")"].concat([0, 1, 2].map(function (i) { var q = qs[i]; return q ? q.text + (s.answers[q.id] ? " Notes: " + s.answers[q.id] : "") : ""; }))
      .concat([pts.map(function (f) { return f.text; }).join("; "), s.role, s.nextDate, src.map(function (x, i) { return "[" + (i + 1) + "]"; }).join(" ")]);
    $$("[data-fc-f]").forEach(function (td) { td.textContent = vals[+td.getAttribute("data-fc-f")] || ""; });
    var app = $("#fc-appendix"); if (app) { app.hidden = !src.length; app.querySelector("ol").innerHTML = src.map(function (x) { return "<li>" + esc(x) + "</li>"; }).join(""); }
  }

  // ---------- after the visit ----------
  function renderAfter() {
    var box = $("#fc-after"); if (!box) return;
    if (!st.prepared) return;
    var s = st.s, A = D.after, r = F.review(s), comp = F.competing(s);
    var fl = function (f) { return "<li><strong>" + esc(A.kinds[f.kind]) + "</strong> (" + esc(A.status[f.status]) + (f.on ? ", " + esc(f.on) : "") + "): " + esc(f.text) + (f.timing ? ". When: " + esc(f.timing) : "") + (f.method ? ". How: " + esc(f.method) : "") + (f.uncertainty ? ". Uncertainty: " + esc(f.uncertainty) : "") + "</li>"; };
    var side = Object.keys(comp).length > 1 || (comp.account && comp.account.length > 1) ? "<div class=\"fc-side\">" + Object.keys(comp).map(function (k) { return "<div class=\"cs-card\"><p class=\"fc-label\">" + esc(A.kinds[k]) + "</p><ul class=\"he-list\">" + comp[k].map(fl).join("") + "</ul></div>"; }).join("") + "</div>" : "";
    box.innerHTML = "<form class=\"cs-card fc-find\" id=\"fc-find\"><fieldset><legend>Add a record</legend><p class=\"fc-sub\"><label>Kind <select name=\"kind\">" + Object.keys(A.kinds).map(function (k) { return "<option value=\"" + k + "\">" + esc(A.kinds[k]) + "</option>"; }).join("") + "</select></label>" +
      " <label>Status <select name=\"status\">" + Object.keys(A.status).map(function (k) { return "<option value=\"" + k + "\">" + esc(A.status[k]) + "</option>"; }).join("") + "</select></label></p>" +
      "<label class=\"fc-ans\">What was seen, heard, measured or read<textarea name=\"text\" rows=\"2\" maxlength=\"600\" required></textarea></label>" +
      "<p class=\"fc-sub\"><label>When <input name=\"timing\" maxlength=\"160\" autocomplete=\"off\"></label> <label>How <input name=\"method\" maxlength=\"160\" autocomplete=\"off\"></label> <label>Uncertainty <input name=\"uncertainty\" maxlength=\"160\" autocomplete=\"off\"></label></p>" +
      "<p><button class=\"btn\" type=\"submit\">Add the record</button></p></fieldset></form>" +
      (r.current.length ? "<h3>Recorded for this place and option</h3><ul class=\"he-list\">" + r.current.map(fl).join("") + "</ul>" : "") + side +
      (r.stale.length ? "<div class=\"cs-note cs-note--watch\"><p class=\"cs-note__label\">Needs review</p><p>" + esc(A.stale) + "</p><ul class=\"he-list\">" + r.stale.map(fl).join("") + "</ul></div>" : "") +
      "<form class=\"cs-card\" id=\"fc-change\"><fieldset><legend>" + esc(A.change) + "</legend><div class=\"fc-opts\">" + Object.keys(A.choices).map(function (k) { return "<label class=\"fc-opt\"><input type=\"radio\" name=\"choice\" value=\"" + k + "\"" + (s.change.choice === k ? " checked" : "") + "> " + esc(A.choices[k]) + "</label>"; }).join("") + "</div>" +
      "<label class=\"fc-ans\">Reason<textarea name=\"reason\" rows=\"2\" maxlength=\"600\" required>" + esc(s.change.reason) + "</textarea></label><p><button class=\"btn\" type=\"submit\">Record the change</button></p></fieldset>" +
      (s.change.earlier ? "<p class=\"fc-label\">" + esc(A.earlier) + "</p><p>" + esc(s.change.earlier) + "</p>" : "") +
      (s.change.history.length > 1 ? "<details><summary>Earlier changes</summary><ul class=\"he-list\">" + s.change.history.slice(0, -1).map(function (h) { return "<li>" + esc(A.choices[h.choice] || "") + (h.on ? " (" + esc(h.on) + ")" : "") + ": " + esc(h.reason) + "</li>"; }).join("") + "</ul></details>" : "") + "</form>";
    $("#fc-find").onsubmit = function (e) { e.preventDefault(); var f = e.target, x = F.addFinding(s, { kind: f.kind.value, status: f.status.value, text: f.text.value, timing: f.timing.value, method: f.method.value, uncertainty: f.uncertainty.value }, Date.now() + (st.n++), today()); status(x ? "Record added. It stays your team's own record." : "Not added: the text is empty."); renderAfter(); fillSheet(); };
    $("#fc-change").onsubmit = function (e) { e.preventDefault(); var f = e.target, c = (f.querySelector("input[name=choice]:checked") || {}).value || "", r2 = F.decide(s, c, f.reason.value, today()); status(r2.ok ? "Change recorded. The earlier reasoning is kept." : r2.why === "choice" ? "Choose what changed." : "Give a reason."); if (r2.ok) renderAfter(); };
  }

  // ---------- the six questions for the note ----------
  function renderNQ() {
    $$("#fc-nq li").forEach(function (li) { var q = li.getAttribute("data-q"); if (li.querySelector("textarea")) return; var l = document.createElement("label"); l.className = "fc-ans"; l.innerHTML = "Your answer (optional)<textarea rows=\"2\" maxlength=\"600\" data-nq=\"" + esc(q) + "\"></textarea>"; li.appendChild(l); });
    $$("#fc-nq textarea").forEach(function (t) { t.value = st.s.questions[t.getAttribute("data-nq")] || ""; });
  }

  // ---------- costs ----------
  function renderCosts() {
    var box = $("#fc-costs"); if (!box) return;
    var s = st.s, tot = F.totals(s.costs);
    var row = function (c) { var l = F.line(c); return "<li><strong>" + esc(c.desc || "Line") + "</strong> (" + esc(c.kind || "kind not given") + (c.scope ? ", " + esc(c.scope) : "") + (c.geography ? ", " + esc(c.geography) : "") + "): " +
      (l.state === "ok" || l.state === "zero" ? esc(l.steps.join("; ")) : esc(l.why)) + (c.maintenance ? ". Maintenance: " + esc(c.maintenance) : "") + " <button type=\"button\" class=\"fc-link\" data-rmcost=\"" + esc(c.id) + "\">Remove</button></li>"; };
    box.innerHTML = (s.costs.length ? "<ul class=\"he-list\">" + s.costs.map(row).join("") + "</ul>" : "") +
      (Object.keys(tot.groups).length ? "<p>Totals, kept apart by currency and price year: " + Object.keys(tot.groups).map(function (k) { return esc(tot.groups[k] + " " + k); }).join("; ") + "." + (tot.open.length ? " Still open: " + tot.open.length + " line(s), so no total is complete." : "") + "</p>" : s.costs.length ? "<p>No line can be totalled yet.</p>" : "") +
      (tot.held.length ? "<p class=\"fc-hint\">Left out: " + tot.held.map(function (h) { return esc(h.why); }).join("; ") + ".</p>" : "") +
      "<form class=\"cs-card\" id=\"fc-cost\"><fieldset><legend>Add a cost line</legend><p class=\"fc-sub\"><label>What <input name=\"desc\" maxlength=\"160\" required></label> <label>Basis <select name=\"kind\"><option value=\"\">Not given</option><option value=\"surveyed\">Surveyed</option><option value=\"assumed\">Assumed</option><option value=\"quoted\">Quoted</option></select></label></p>" +
      "<p class=\"fc-sub\"><label>Quantity <input name=\"qty\" inputmode=\"decimal\" maxlength=\"40\"></label> <label>Unit <select name=\"unit\"><option value=\"\">none</option><option>ha</option><option>m2</option><option>km</option><option>m</option><option>unit</option></select></label> <label>Rate <input name=\"rate\" inputmode=\"decimal\" maxlength=\"40\"></label> <label>per <select name=\"rateUnit\"><option value=\"\">same unit</option><option>m2</option><option>ha</option><option>m</option><option>km</option><option>unit</option></select></label></p>" +
      "<p class=\"fc-sub\"><label>Currency (3 letters) <input name=\"currency\" maxlength=\"3\" size=\"4\" autocapitalize=\"characters\"></label> <label>Price year <input name=\"year\" inputmode=\"numeric\" maxlength=\"4\" size=\"5\"></label> <label>Scope <input name=\"scope\" maxlength=\"160\"></label> <label>Geography <input name=\"geography\" maxlength=\"160\"></label> <label>Maintenance <input name=\"maintenance\" maxlength=\"160\"></label></p>" +
      "<p class=\"fc-sub\"><label class=\"fc-opt\"><input type=\"checkbox\" name=\"zero\"> A zero here is intended</label> <label>Shared component label (counted once) <input name=\"shared\" maxlength=\"40\" pattern=\"[a-z0-9-]*\"></label></p><p><button class=\"btn\" type=\"submit\">Add the line</button></p></fieldset></form>";
    $("#fc-cost").onsubmit = function (e) { e.preventDefault(); var f = e.target, o = { id: "c-" + (Date.now() + st.n++).toString(36) };
      ["desc", "kind", "qty", "unit", "rate", "rateUnit", "currency", "year", "scope", "geography", "maintenance", "shared"].forEach(function (k) { o[k] = f[k].value.trim(); }); o.currency = o.currency.toUpperCase(); o.zero = f.zero.checked;
      var all = F.clean(Object.assign({}, s, { costs: s.costs.concat([o]) })); if (all && all.costs.length > s.costs.length) { s.costs = all.costs; status("Line added."); } else status("Not added."); renderCosts(); };
    $$("[data-rmcost]", box).forEach(function (b) { b.onclick = function () { s.costs = s.costs.filter(function (c) { return c.id !== b.getAttribute("data-rmcost"); }); renderCosts(); }; });
  }

  // ---------- hand-over to Assess a heat investment ----------
  var HK = "cs-heat-assessment-v1";
  function needH(cb) { if (window.CS_HIA) return cb(); var sc = document.createElement("script"); sc.src = "/plan/investment/core.js"; sc.onload = cb; sc.onerror = function () { status("The assessment's rules could not be loaded, so nothing is changed."); }; document.head.appendChild(sc); }
  function renderHandoff() {
    var box = $("#fc-handoff"); if (!box) return;
    box.innerHTML = "<p><button type=\"button\" class=\"btn\" id=\"fc-hpre\">Preview what would change</button></p><div id=\"fc-hout\"></div>";
    $("#fc-hpre").onclick = function () { needH(preview); };
  }
  function known() { return D.indicators.map(function (i) { return i.id; }); }
  function preview() {
    var H = window.CS_HIA, out = $("#fc-hout"), raw; try { raw = localStorage.getItem(HK); } catch (e) { out.innerHTML = "<p>" + esc(W.blocked) + "</p>"; return; }
    var r = H.readStore(raw, known());
    if (r.state === "malformed" || r.state === "unsupported") { out.innerHTML = "<p>The saved assessments could not be read here, so nothing is changed.</p>"; return; }
    if (!r.list.length) { out.innerHTML = "<p>" + esc(D.handoff.none) + " <a href=\"" + esc(D.investBase) + "\">Assess a heat investment</a></p>"; return; }
    var pick = (out.querySelector("select") || {}).value || r.list[0].id, a = r.list.filter(function (x) { return x.id === pick; })[0] || r.list[0];
    var rows = F.preview(F.clean(st.s), a), A = D.handoff.actions;
    var show = function (v) { return esc(typeof v === "object" ? Object.keys(v).filter(function (k) { return v[k] && typeof v[k] !== "object"; }).map(function (k) { return k + ": " + v[k]; }).join("; ") : v); };
    out.innerHTML = "<p><label>Assessment <select id=\"fc-hsel\">" + r.list.map(function (x) { return "<option value=\"" + esc(x.id) + "\"" + (x.id === a.id ? " selected" : "") + ">" + esc(x.title || x.keep || x.id) + "</option>"; }).join("") + "</select></label></p>" +
      "<div class=\"br-tablewrap\" role=\"region\" aria-label=\"What would change\" tabindex=\"0\"><table class=\"br-table\"><thead><tr><th scope=\"col\">Item</th><th scope=\"col\">What would happen</th><th scope=\"col\">Exact fields</th></tr></thead><tbody>" +
      rows.map(function (x) { return "<tr><th scope=\"row\">" + esc(x.target) + " " + esc(x.id) + "</th><td>" + esc(A[x.action]) + (x.action === "conflict" ? "<br><label class=\"fc-opt\"><input type=\"radio\" name=\"hc-" + esc(x.id) + "\" value=\"keep\" checked> " + esc(D.handoff.keep) + "</label><label class=\"fc-opt\"><input type=\"radio\" name=\"hc-" + esc(x.id) + "\" value=\"replace\"> " + esc(D.handoff.replace) + "</label>" : "") + "</td><td>" + show(x.value) + "</td></tr>"; }).join("") + "</tbody></table></div>" +
      "<p><button type=\"button\" class=\"btn btn--primary\" id=\"fc-hadd\">Add to the assessment</button></p>";
    $("#fc-hsel").onchange = preview;
    $("#fc-hadd").onclick = function () {
      var again; try { again = H.readStore(localStorage.getItem(HK), known()); } catch (e) { status(W.blocked); return; }
      var cur = again.list.filter(function (x) { return x.id === a.id; })[0]; if (!cur) { status("That assessment is no longer saved here, so nothing is changed."); return; }
      var ch = {}; rows.forEach(function (x) { var c = out.querySelector("input[name=\"hc-" + x.id + "\"]:checked"); if (c) ch[x.id] = c.value; });
      var res = F.apply(F.clean(st.s), cur, ch), list = again.list.map(function (x) { return x.id === cur.id ? H.clean(res.assessment, known()) : x; });
      var text = H.writeStore(list, again.rev + 1, null);
      try { localStorage.setItem(HK, text); } catch (e) { status(W.blocked); return; }
      status(localStorage.getItem(HK) === text ? (res.done.length ? "Added to the assessment: " + res.done.length + " item(s). Open its note to see the field visit." : "Nothing to add.") : "Not added: what was stored does not match.");
      preview();
    };
  }

  load(); formFrom(); fromLink(); render();
}());
