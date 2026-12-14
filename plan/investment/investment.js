/* Common Shade: Assess a heat investment, the page script for /plan/investment/ and its pages.
   The page is a blank worksheet; this script binds its fields ([data-f] paths) to the visitor's own assessment, kept in
   memory and written to this browser (cs-heat-assessment-v1) only when the visitor presses Save, after the scope note.
   Temporary mode never writes. Nothing is sent anywhere and no answer is written into the address: the only address
   values read are public ids from Common Shade's own links (?action=, ?solutions=, ?sector=).
   Rules are in core.js (window.CS_HIA); words and definitions come from the builder (window.HIA_DEF). */
(function () {
  "use strict";
  var H = window.CS_HIA, D = window.HIA_DEF, art = document.querySelector("[data-hia-page]");
  if (!H || !D || !art) return;
  var PAGE = art.getAttribute("data-hia-page"), SECTOR = art.getAttribute("data-sector") || "";
  var $ = function (s, r) { return (r || document).querySelector(s); }, $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var esc = H.esc, today = function () { var d = new Date(); return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2); };
  var KNOWN = D.indicators.map(function (i) { return i.id; }), GATES = D.gates.map(function (g) { return g.id; });
  var st = { list: [], cur: null, temp: false, dirty: false, rev: 0, storeOk: true, store: "none" };
  var status = function (t) { var s = $("#hia-status"); if (s) s.textContent = t; };

  // ---------- storage: read never throws; write is confirmed by reading back ----------
  function readRaw() { try { return localStorage.getItem(H.KEY); } catch (e) { st.storeOk = false; return null; } }
  function load() {
    var r = H.readStore(readRaw(), KNOWN); st.store = r.state; st.list = r.list; st.rev = r.rev; st.last = r.last;
    if (r.state === "malformed") status("The saved assessments in this browser could not be read. They are left as they are; nothing will overwrite them until you delete them.");
    if (r.state === "unsupported") status("The saved assessments were written by a newer version of this page and are left untouched.");
  }
  function persist(list, msg) {
    if (st.store === "malformed" || st.store === "unsupported") { status("Not saved: the existing saved data could not be read, so it is not overwritten. Download your work instead."); return false; }
    var cur = H.readStore(readRaw(), KNOWN);
    if (cur.rev !== st.rev) { status("Not saved: this assessment was changed in another tab. Reload the page to see the latest version, or download your work first."); return false; }
    var text = H.writeStore(list, st.rev + 1, st.cur && list.some(function (a) { return a.id === st.cur.id; }) ? { id: st.cur.id, route: location.pathname } : null);
    try { localStorage.setItem(H.KEY, text); } catch (e) { status("Not saved: this browser refused to store it (storage may be full or switched off). Download your work to keep it."); return false; }
    if (readRaw() !== text) { status("Not saved: what was stored does not match. Download your work to keep it."); return false; }
    st.rev += 1; st.list = list; status(msg); return true;
  }

  // ---------- the current assessment ----------
  function newAssessment() {
    var a = H.blankAssessment(H.newId("hia", Date.now()), today());
    var q = new URLSearchParams(location.search), act = q.get("action"), sec = q.get("sector");
    if (act && D.levers.some(function (l) { return l.id === act; })) a.actionId = act;
    if (sec && H.SECTORS.indexOf(sec) >= 0) a.sector = sec;
    if (SECTOR) a.sector = a.sector || SECTOR;
    return a;
  }
  function ensure() { if (!st.cur) { st.cur = newAssessment(); st.dirty = false; } return st.cur; }
  function touch() { st.dirty = true; if (st.cur) st.cur.updated = today(); bar(); outputs(); }
  function get(o, p) { return p.split(".").reduce(function (x, k) { return x == null ? undefined : x[k]; }, o); }
  function set(o, p, v) { var ks = p.split("."), x = o; for (var i = 0; i < ks.length - 1; i++) { var k = ks[i]; if (k === "__proto__" || k === "constructor" || k === "prototype") return; if (!x[k] || typeof x[k] !== "object") x[k] = {}; x = x[k]; } x[ks[ks.length - 1]] = v; }
  var PERSONAL = /[^\s@]+@[^\s@]+\.[a-z]{2,}|(?:\+|\b)\d[\d\s().-]{8,}\d\b/i;
  function warnPersonal(el) { var bad = typeof el.value === "string" && PERSONAL.test(el.value) && !/^\d[\d,.\s]*$/.test(el.value.trim()); el.setAttribute("aria-invalid", bad ? "true" : "false");
    var w = el.parentNode.querySelector(".hia-warn"); if (bad && !w) { w = document.createElement("span"); w.className = "hia-warn"; w.textContent = "This looks like contact details. The assessment keeps no contact details: describe a role instead."; el.parentNode.appendChild(w); } else if (!bad && w) w.remove(); }
  function fill() {
    var a = st.cur || H.blankAssessment("x", "");
    $$("[data-f]").forEach(function (el) { var v = get(a, el.getAttribute("data-f")); if (el.type === "checkbox") el.checked = v === true; else el.value = v == null ? (el.tagName === "SELECT" && el.querySelector('option[value="unanswered"]') ? "unanswered" : "") : String(v); });
  }
  document.addEventListener("input", function (e) {
    var el = e.target, p = el.getAttribute && el.getAttribute("data-f"); if (!p) return;
    ensure(); set(st.cur, p, el.type === "checkbox" ? el.checked : el.value); if (el.tagName !== "SELECT" && el.type !== "checkbox") warnPersonal(el); touch();
  });
  document.addEventListener("change", function (e) { var el = e.target; if (el.getAttribute && el.getAttribute("data-f") && (el.type === "checkbox" || el.tagName === "SELECT")) { ensure(); set(st.cur, el.getAttribute("data-f"), el.type === "checkbox" ? el.checked : el.value); touch(); } });

  // ---------- the bar: open, new, save, temporary, download, import, delete ----------
  function title(a) { return a.title || a.keep || a.decision || "Untitled assessment, started " + a.created; }
  function bar() {
    var b = $("#hia-bar"); if (!b) return; b.hidden = false;
    var pick = $("#hia-pick"); pick.innerHTML = "<option value=\"\">" + (st.list.length ? "Open a saved assessment" : "No saved assessments") + "</option>" + st.list.map(function (a) { return "<option value=\"" + esc(a.id) + "\"" + (st.cur && a.id === st.cur.id ? " selected" : "") + ">" + esc(title(a).slice(0, 60)) + "</option>"; }).join("");
    var saved = st.cur && st.list.some(function (a) { return a.id === st.cur.id; });
    $("#hia-which").textContent = !st.cur ? "No assessment open. Type in any field to start one." : (saved ? "Open: " : "New: ") + title(st.cur).slice(0, 80);
    $("#hia-mode").textContent = st.temp ? "Temporary: nothing is saved, and closing the page discards it." : !st.cur ? "" : st.dirty ? (saved ? "Changes not saved yet." : "Not saved yet.") : saved ? "Saved in this browser." : "";
    var s = $("#hia-save"); s.disabled = !st.cur || st.temp || !st.dirty || !st.storeOk; s.textContent = saved ? "Save changes" : "Save in this browser";
    var t = $("#hia-temp"); t.setAttribute("aria-pressed", st.temp ? "true" : "false"); t.textContent = st.temp ? "Temporary mode is on" : "Temporary: do not save";
    $("#hia-delete").disabled = !saved; $("#hia-export").disabled = !st.cur;
  }
  function wireBar() {
    if (!$("#hia-bar")) return;
    $("#hia-pick").addEventListener("change", function () { var id = this.value; if (!id) return; if (st.dirty && !confirm("Open another assessment? Changes not saved here will be lost.")) { bar(); return; } st.cur = JSON.parse(JSON.stringify(st.list.filter(function (a) { return a.id === id; })[0])); st.dirty = false; render(); });
    $("#hia-new").addEventListener("click", function () { if (st.dirty && !confirm("Start a new assessment? Changes not saved here will be lost.")) return; st.cur = newAssessment(); st.dirty = false; render(); status("A new, empty assessment. Nothing is saved until you press Save."); });
    $("#hia-save").addEventListener("click", function () { if (st.temp) { save(); return; } if (!st.list.length) { $("#hia-scope").hidden = false; $("#hia-scope-ok").focus(); return; } save(); });
    $("#hia-scope-ok").addEventListener("click", function () { $("#hia-scope").hidden = true; save(); });
    $("#hia-scope-no").addEventListener("click", function () { $("#hia-scope").hidden = true; status("Not saved. Your answers stay on this page until you close it."); });
    $("#hia-temp").addEventListener("click", function () { st.temp = !st.temp; bar(); status(st.temp ? "Temporary mode: nothing will be saved." : "Temporary mode is off. Press Save to keep this assessment in this browser."); });
    $("#hia-export").addEventListener("click", function () { if (!st.cur) return; download(JSON.stringify({ format: H.FORMAT, version: H.SCHEMA, assessments: [H.clean(st.cur, KNOWN)] }, null, 1), "heat-investment-assessment.json", "application/json"); status("Downloaded. The file is yours; Common Shade has no copy."); });
    $("#hia-delete").addEventListener("click", function () {
      if (!st.cur || !confirm("Delete this assessment from this browser? This cannot be undone. Download it first if you may need it.")) return;
      var id = st.cur.id, list = st.list.filter(function (a) { return a.id !== id; });
      if (persist(list, "Deleted from this browser.")) { st.cur = null; st.dirty = false; render(); }
    });
    $("#hia-import").addEventListener("change", function () {
      var f = this.files && this.files[0], box = $("#hia-preview"); if (!f) return;
      if (f.size > 2000000) { status("The file is too large to be an assessment."); return; }
      var rd = new FileReader(); rd.onload = function () {
        var r = H.readImport(String(rd.result), KNOWN); box.hidden = false;
        if (!r.ok) { box.innerHTML = "<p class=\"hia-warn\">Not imported: " + r.errors.map(esc).join(" ") + " Nothing was changed.</p>"; return; }
        var clash = r.list.filter(function (a) { return st.list.some(function (b) { return b.id === a.id; }); });
        box.innerHTML = "<p>This file holds " + r.list.length + " assessment" + (r.list.length === 1 ? "" : "s") + ": " + r.list.map(function (a) { return esc(title(a).slice(0, 60)); }).join("; ") + "." + (clash.length ? " " + clash.length + " already exist here and would be replaced." : "") + " Nothing changes until you confirm.</p><p class=\"hia-row\"><button type=\"button\" class=\"btn\" id=\"hia-imp-ok\">Import into this browser</button> <button type=\"button\" class=\"btn btn--ghost\" id=\"hia-imp-no\">Cancel</button></p>";
        $("#hia-imp-no").onclick = function () { box.hidden = true; box.innerHTML = ""; status("Import cancelled. Nothing was changed."); };
        $("#hia-imp-ok").onclick = function () { var ids = r.list.map(function (a) { return a.id; }), list = st.list.filter(function (a) { return ids.indexOf(a.id) < 0; }).concat(r.list); if (list.length > 20) { status("Not imported: this browser keeps at most 20 assessments. Delete one first."); return; } st.cur = JSON.parse(JSON.stringify(r.list[0])); if (persist(list, "Imported and saved in this browser.")) { st.dirty = false; box.hidden = true; render(); } };
      }; rd.readAsText(f); this.value = "";
    });
    window.addEventListener("beforeunload", function (e) { if (st.dirty && !st.temp && st.cur && H.started(st.cur)) { e.preventDefault(); e.returnValue = ""; } });
    window.addEventListener("storage", function (e) { if (e.key === H.KEY) { load(); bar(); status("The saved assessments changed in another tab."); } });
  }
  function save() {
    if (!st.cur) return; if (st.temp) { status("Temporary mode is on, so nothing was saved. Turn it off to save, or download your work."); return; }
    var c = H.clean(st.cur, KNOWN); if (!c) { status("Not saved: the assessment could not be read."); return; }
    var list = st.list.filter(function (a) { return a.id !== c.id; }).concat([c]);
    if (list.length > 20) { status("Not saved: this browser keeps at most 20 assessments. Delete one first."); return; }
    if (persist(list, "Saved in this browser.")) { st.cur = JSON.parse(JSON.stringify(c)); st.dirty = false; bar(); }
  }
  function download(text, name, type) { var b = new Blob([text], { type: type }), u = URL.createObjectURL(b), a = document.createElement("a"); a.href = u; a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(u); }, 1000); }

  // ---------- lists of items (groups, periods, changes, options, channels) ----------
  function listUI(box, arr, spec, label, max, onRemove) {
    if (!box) return; var a = st.cur, items = a ? get(a, arr) || [] : [];
    box.innerHTML = items.map(function (it, i) {
      return "<fieldset class=\"hia-it cs-row\"><legend>" + esc(label) + " " + (i + 1) + "</legend>" + spec.map(function (f) {
        var id = "l-" + arr.replace(/\./g, "-") + "-" + i + "-" + f[0], v = it[f[0]];
        if (f[2] === "check") return "<p class=\"hia-f hia-f--c\"><input type=\"checkbox\" id=\"" + id + "\" data-l=\"" + arr + "|" + i + "|" + f[0] + "\"" + (v ? " checked" : "") + "> <label for=\"" + id + "\">" + esc(f[1]) + "</label></p>";
        if (Array.isArray(f[2])) return "<p class=\"hia-f hia-f--s\"><label for=\"" + id + "\">" + esc(f[1]) + "</label><select id=\"" + id + "\" data-l=\"" + arr + "|" + i + "|" + f[0] + "\">" + f[2].map(function (o) { return "<option value=\"" + esc(o[0]) + "\"" + (v === o[0] ? " selected" : "") + ">" + esc(o[1]) + "</option>"; }).join("") + "</select></p>";
        return "<p class=\"hia-f\"><label for=\"" + id + "\">" + esc(f[1]) + "</label><input id=\"" + id + "\" type=\"" + (f[2] || "text") + "\" maxlength=\"" + (f[3] || 160) + "\" data-l=\"" + arr + "|" + i + "|" + f[0] + "\" value=\"" + esc(v == null ? "" : v) + "\"></p>";
      }).join("") + "<p class=\"hia-row\"><button type=\"button\" class=\"btn btn--ghost\" data-l-del=\"" + arr + "|" + i + "\">Remove " + esc(label.toLowerCase()) + " " + (i + 1) + "</button></p></fieldset>";
    }).join("");
    box.setAttribute("data-max", max);
  }
  document.addEventListener("input", function (e) { var p = e.target.getAttribute && e.target.getAttribute("data-l"); if (!p) return; var s = p.split("|"), arr = get(st.cur, s[0]); if (!arr || !arr[+s[1]]) return; arr[+s[1]][s[2]] = e.target.type === "checkbox" ? e.target.checked : e.target.value; if (e.target.type === "text") warnPersonal(e.target); touch(); });
  document.addEventListener("change", function (e) { var p = e.target.getAttribute && e.target.getAttribute("data-l"); if (!p || (e.target.type !== "checkbox" && e.target.tagName !== "SELECT")) return; var s = p.split("|"), arr = get(st.cur, s[0]); if (!arr || !arr[+s[1]]) return; arr[+s[1]][s[2]] = e.target.type === "checkbox" ? e.target.checked : e.target.value; touch(); if (s[0] === "options") lists(); });
  document.addEventListener("click", function (e) {
    var d = e.target.getAttribute && e.target.getAttribute("data-l-del"); if (!d) return; var s = d.split("|"), arr = get(st.cur, s[0]); if (!arr) return;
    if (!confirm("Remove this item?")) return; arr.splice(+s[1], 1); touch(); lists(); status("Removed.");
  });
  function addItem(arr, max, make) { ensure(); var list = get(st.cur, arr); if (!Array.isArray(list)) { set(st.cur, arr, []); list = get(st.cur, arr); } if (list.length >= max) { status("At most " + max + "."); return; } list.push(make(list)); touch(); lists(); var last = $$("[data-l^=\"" + arr + "|" + (list.length - 1) + "|\"]")[0]; if (last) last.focus(); }
  var nid = function (p, list) { var n = list.length + 1; while (list.some(function (x) { return x.id === p + n; })) n++; return p + n; };

  // ---------- page parts ----------
  var STATE_O = H.STATES.map(function (s) { return [s, D.states[s]]; });
  function lists() {
    if (PAGE === "gender") {
      listUI($("#hia-groups"), "groups", [["label", "Group (a role or kind of work, never a name)"], ["work", "Work or setting"]], "Group", 12);
      listUI($("#hia-periods"), "periods", [["label", "Group or activity"], ["start", "Starts (hh:mm)", "time"], ["end", "Ends (hh:mm)", "time"], ["activity", "What people do"], ["paid", "Paid work", "check"], ["care", "Care work", "check"], ["protection", "Protection available then"]], "Time period", 24);
      listUI($("#hia-changes"), "changes", [["barrier", "Barrier", "text", 600], ["who", "Who it affects (a group)"], ["evidence", "Evidence", "text", 600], ["previous", "What was planned before", "text", 600], ["proposed", "Proposed change", "text", 600], ["influenced", "Whose input shaped it"], ["owner", "Who decides (a role)"], ["budget", "Budget line"], ["validation", "How affected people will check it"], ["status", "Status", [["proposed", "Proposed"], ["accepted", "Accepted by the team"], ["declined", "Declined (say why below)"], ["unresolved", "Unresolved"]]], ["declined", "If declined, why", "text", 600]], "Design change", 60);
    }
    if (PAGE === "compare") {
      listUI($("#hia-options"), "options", [["label", "Short name of the option"], ["current", "This is current practice (the reference)", "check"], ["scope", "What it includes", "text", 600]], "Option", 3);
      compareUI();
    }
    if (PAGE === "warnings") listUI($("#hia-channels"), "warning.reach.channels", [["label", "Channel"], ["reached", "People reached by it"]], "Channel", 8);
    if (PAGE === "review") rvLists();
    outputs();
  }
  function outputs() {
    var a = st.cur;
    if (PAGE === "gender") {
      var box = $("#hia-items"); if (box) {
        if (!a) box.innerHTML = "";
        else { var g = H.genderItems(H.clean(a, KNOWN), D.domains.map(function (d) { return d.id; })), name = function (id) { return D.domains.filter(function (d) { return d.id === id; })[0].title; };
          box.innerHTML = (g.drafts.length ? "<p><b>Barriers with no design change yet:</b></p><ul class=\"he-list\">" + g.drafts.map(function (id) { return "<li>" + esc(name(id)) + " <button type=\"button\" class=\"btn btn--ghost\" data-draft=\"" + id + "\">Draft a change</button></li>"; }).join("") + "</ul>" : "") +
            (g.questions.length ? "<p><b>Questions to answer:</b> " + g.questions.map(name).map(esc).join("; ") + ".</p>" : "") + (g.reviews.length ? "<p><b>Conflicting evidence to review:</b> " + g.reviews.map(name).map(esc).join("; ") + ".</p>" : "") +
            "<p class=\"hia-hint\">Influence on the design: " + esc(H.influence(a.domains.d8)) + ". " + H.confirmed(a).length + " change" + (H.confirmed(a).length === 1 ? "" : "s") + " accepted by the team.</p>"; }
      }
      var cov = $("#hia-covered"); if (cov && a) { var m = H.coveredMinutes(a.periods || []), o = H.overlaps(a.periods || []); cov.textContent = m === null ? "" : "The periods entered cover " + Math.floor(m / 60) + " h " + (m % 60) + " min of the day, counted once." + (o.length ? " " + o.length + " pair" + (o.length === 1 ? " overlaps" : "s overlap") + "; overlapping time is not added twice." : ""); }
    }
    if (PAGE === "compare") result();
    if (PAGE === "warnings") warnOut();
    if (PAGE === "indicators") indPlan();
    if (PAGE === "note") { noteOut(); fcaseOut(); }
    if (PAGE === "review") reviewOut();
  }
  document.addEventListener("click", function (e) { var id = e.target.getAttribute && e.target.getAttribute("data-draft"); if (!id) return; var d = st.cur.domains[id] || {};
    addItem("changes", 60, function (l) { return { id: nid("c", l), domain: id, barrier: d.answer || "", evidence: d.evidence || "", status: "proposed" }; }); status("A draft change was added below. It stays a proposal until the team accepts it."); });

  // ---------- C ----------
  function compareUI() {
    var a = st.cur, gb = $("#hia-gates"), mb = $("#hia-matrix"), wb = $("#hia-weights"); if (!gb) return;
    if (!a || !(a.options || []).length) { gb.innerHTML = mb.innerHTML = wb.innerHTML = ""; return; }
    var opts = a.options, C = a.compare;
    gb.innerHTML = "<div class=\"hia-scroll\" role=\"region\" aria-label=\"Conditions by option\" tabindex=\"0\"><table class=\"hia-crit\"><thead><tr><th scope=\"col\">Condition</th>" + opts.map(function (o, i) { return "<th scope=\"col\">" + esc(o.label || "Option " + (i + 1)) + "</th>"; }).join("") + "</tr></thead><tbody>" +
      D.gates.map(function (g) { return "<tr><th scope=\"row\">" + esc(g.name) + "</th>" + opts.map(function (o, i) { var v = ((o.gates || {})[g.id] || {}); return "<td><label class=\"visually-hidden\" for=\"g-" + i + "-" + g.id + "\">" + esc(g.name) + ", " + esc(o.label || "option " + (i + 1)) + "</label><select id=\"g-" + i + "-" + g.id + "\" data-gate=\"" + i + "|" + g.id + "\">" + [["unknown", "Not known"], ["met", "Met"], ["unmet", "Not met"], ["na", "Not applicable"]].map(function (x) { return "<option value=\"" + x[0] + "\"" + ((v.status || "unknown") === x[0] ? " selected" : "") + ">" + x[1] + "</option>"; }).join("") + "</select><input type=\"text\" maxlength=\"600\" placeholder=\"Reason or source\" aria-label=\"Reason or source\" data-gate-r=\"" + i + "|" + g.id + "\" value=\"" + esc(v.reason || "") + "\"></td>"; }).join("") + "</tr>"; }).join("") + "</tbody></table></div>";
    mb.innerHTML = "<div class=\"hia-scroll\" role=\"region\" aria-label=\"Evidence by criterion and option\" tabindex=\"0\"><table class=\"hia-crit hia-mx\"><thead><tr><th scope=\"col\">Criterion</th><th scope=\"col\">How it is valued</th>" + opts.map(function (o, i) { return "<th scope=\"col\">" + esc(o.label || "Option " + (i + 1)) + "</th>"; }).join("") + "</tr></thead><tbody>" +
      D.criteria.map(function (c) { var cr = C.criteria[c.id] || { active: true, kind: "qualitative" }, an = C.anchors[c.id] || {}, lin = cr.kind === "linear";
        return "<tr" + (cr.active === false ? " class=\"is-off\"" : "") + "><th scope=\"row\">" + esc(c.name) + "<label class=\"hia-mini\"><input type=\"checkbox\" data-crit=\"" + c.id + "|active\"" + (cr.active !== false ? " checked" : "") + "> Used</label>" + (cr.active === false ? "<input type=\"text\" maxlength=\"160\" placeholder=\"Why it is not used\" aria-label=\"Why " + esc(c.name) + " is not used\" data-crit=\"" + c.id + "|reason\" value=\"" + esc(cr.reason || "") + "\">" : "") + "</th>" +
          "<td><select aria-label=\"How " + esc(c.name) + " is valued\" data-crit=\"" + c.id + "|kind\">" + [["qualitative", "In words only"], ["rubric", "Agreed 0 to 100"], ["linear", "Measured, between two levels"]].map(function (x) { return "<option value=\"" + x[0] + "\"" + (cr.kind === x[0] ? " selected" : "") + ">" + x[1] + "</option>"; }).join("") + "</select>" +
          (lin ? "<input type=\"text\" inputmode=\"decimal\" placeholder=\"Least preferred level\" aria-label=\"Least preferred level\" data-anc=\"" + c.id + "|least\" value=\"" + esc(an.least || "") + "\"><input type=\"text\" inputmode=\"decimal\" placeholder=\"Most preferred level\" aria-label=\"Most preferred level\" data-anc=\"" + c.id + "|most\" value=\"" + esc(an.most || "") + "\"><input type=\"text\" placeholder=\"Unit\" aria-label=\"Unit\" data-crit=\"" + c.id + "|unit\" value=\"" + esc(cr.unit || "") + "\"><label class=\"hia-mini\"><input type=\"checkbox\" data-anc=\"" + c.id + "|saturate\"" + (an.saturate ? " checked" : "") + "> Accept the nearest end for values outside</label>" : cr.kind === "rubric" ? "<input type=\"text\" maxlength=\"160\" placeholder=\"The middle level, in words\" aria-label=\"The middle level of " + esc(c.name) + ", in words\" data-crit=\"" + c.id + "|midNote\" value=\"" + esc(cr.midNote || "") + "\">" : "") + "</td>" +
          opts.map(function (o, i) { var v = (o.cells || {})[c.id] || {}; return "<td>" + (cr.kind === "qualitative" ? "<textarea rows=\"2\" maxlength=\"600\" aria-label=\"" + esc(c.name) + ", " + esc(o.label || "option " + (i + 1)) + "\" data-cell=\"" + i + "|" + c.id + "|basis\">" + esc(v.basis || "") + "</textarea>" :
            "<input type=\"text\" inputmode=\"decimal\" placeholder=\"" + (lin ? "Observed" : "0 to 100") + "\" aria-label=\"" + esc(c.name) + ", " + esc(o.label || "option " + (i + 1)) + (lin ? ", observed" : ", value") + "\" data-cell=\"" + i + "|" + c.id + "|" + (lin ? "observed" : "value") + "\" value=\"" + esc(lin ? v.observed || "" : v.value || "") + "\"><input type=\"text\" inputmode=\"decimal\" placeholder=\"High end, if a range\" aria-label=\"High end of the range\" data-cell=\"" + i + "|" + c.id + "|" + (lin ? "high" : "valueHigh") + "\" value=\"" + esc(lin ? v.high || "" : v.valueHigh || "") + "\"><input type=\"text\" maxlength=\"600\" placeholder=\"Basis\" aria-label=\"Basis\" data-cell=\"" + i + "|" + c.id + "|basis\" value=\"" + esc(v.basis || "") + "\">") + "</td>"; }).join("") + "</tr>"; }).join("") + "</tbody></table></div>";
    var sc = (C.scenarios || [])[0] || { weights: {} };
    wb.innerHTML = "<p class=\"hia-f\"><label for=\"hia-scn\">Whose priorities these weights reflect</label><input id=\"hia-scn\" type=\"text\" maxlength=\"160\" data-scn=\"by\" value=\"" + esc(sc.by || "") + "\"></p><div class=\"hia-weights\">" + D.criteria.filter(function (c) { var cr = C.criteria[c.id]; return cr && cr.active !== false && cr.kind !== "qualitative"; }).map(function (c) {
      return "<p class=\"hia-f hia-f--s\"><label for=\"w-" + c.id + "\">" + esc(c.name) + "</label><input id=\"w-" + c.id + "\" type=\"text\" inputmode=\"decimal\" data-w=\"" + c.id + "\" value=\"" + esc(sc.weights[c.id] || "") + "\"></p>"; }).join("") + "</div><p class=\"hia-hint\">Only criteria valued as numbers take a weight. Criteria in words stay in the evidence table beside the result.</p>";
  }
  function scen() { var C = ensure().compare; if (!C.scenarios.length) C.scenarios.push({ id: "s1", name: "", by: "", rationale: "", weights: {} }); return C.scenarios[0]; }
  document.addEventListener("input", function (e) {
    var t = e.target, g;
    if ((g = t.getAttribute("data-gate-r"))) { var s = g.split("|"), o = st.cur.options[+s[0]]; o.gates = o.gates || {}; o.gates[s[1]] = o.gates[s[1]] || { status: "unknown" }; o.gates[s[1]].reason = t.value; touch(); }
    else if ((g = t.getAttribute("data-cell"))) { var c = g.split("|"), op = st.cur.options[+c[0]]; op.cells = op.cells || {}; op.cells[c[1]] = op.cells[c[1]] || {}; op.cells[c[1]][c[2]] = t.value; touch(); }
    else if ((g = t.getAttribute("data-anc")) && t.type !== "checkbox") { var n = g.split("|"), A = st.cur.compare.anchors; A[n[0]] = A[n[0]] || {}; A[n[0]][n[1]] = t.value; touch(); }
    else if ((g = t.getAttribute("data-crit")) && t.tagName === "INPUT" && t.type === "text") { var k = g.split("|"), CR = st.cur.compare.criteria; CR[k[0]] = CR[k[0]] || { active: true, kind: "qualitative" }; CR[k[0]][k[1]] = t.value; touch(); }
    else if ((g = t.getAttribute("data-w"))) { scen().weights[g] = t.value; touch(); }
    else if (t.getAttribute("data-scn")) { scen().by = t.value; touch(); }
  });
  document.addEventListener("change", function (e) {
    var t = e.target, g;
    if ((g = t.getAttribute("data-gate"))) { var s = g.split("|"), o = st.cur.options[+s[0]]; o.gates = o.gates || {}; o.gates[s[1]] = o.gates[s[1]] || {}; o.gates[s[1]].status = t.value; touch(); }
    else if ((g = t.getAttribute("data-crit")) && (t.type === "checkbox" || t.tagName === "SELECT")) { var k = g.split("|"), CR = ensure().compare.criteria; CR[k[0]] = CR[k[0]] || { active: true, kind: "qualitative" }; CR[k[0]][k[1]] = t.type === "checkbox" ? t.checked : t.value; touch(); compareUI(); }
    else if ((g = t.getAttribute("data-anc")) && t.type === "checkbox") { var n = g.split("|"), A = st.cur.compare.anchors; A[n[0]] = A[n[0]] || {}; A[n[0]].saturate = t.checked; touch(); }
  });
  function pts(x) { return Math.round(x); }
  function result() {
    var box = $("#hia-result"); if (!box) return; var a = st.cur;
    if (!a || !(a.options || []).length) { box.innerHTML = "<p>Nothing is computed until the conditions, evidence and weights above are entered.</p>"; return; }
    var c = H.clean(a, KNOWN); var numeric = H.CRITERIA.filter(function (k) { var cr = c.compare.criteria[k]; return cr && cr.active !== false && cr.kind !== "qualitative"; });
    // criteria valued in words are not part of the weighted sum: they stay in the table
    H.CRITERIA.forEach(function (k) { if (numeric.indexOf(k) < 0) c.compare.criteria[k] = Object.assign({}, c.compare.criteria[k] || { kind: "qualitative" }, { active: false }); });
    var r = H.evaluate(c, "s1", GATES), out = [];
    out.push("<p class=\"hia-reading\"><b>" + esc(r.ranked || r.status === "ranges" || r.status === "more-evidence" ? H.reading(r, r.ranked && !r.bounded ? H.sensitivity(r.rows.filter(function (x) { return x.eligible; }), r.raw) : null) : "More evidence needed") + "</b></p>");
    r.reasons.forEach(function (t) { out.push("<p>" + esc(t) + "</p>"); });
    r.eligibility.forEach(function (e, i) { if (e.status !== "eligible") out.push("<p>" + esc(c.options[i].label || "Option " + (i + 1)) + ": " + (e.status === "redesign" ? "a condition is not met (" + e.unmet.map(function (g) { return D.gates.filter(function (x) { return x.id === g; })[0].name; }).map(esc).join(", ") + "), so it is redesigned or set aside, not weighted." : "a condition is not yet known (" + e.unknown.map(function (g) { return D.gates.filter(function (x) { return x.id === g; })[0].name; }).map(esc).join(", ") + "), so it is checked before it is weighted.") + "</p>"); });
    if (r.shares) {
      var keys = Object.keys(r.shares), whole = keys.map(function (k) { return pts(r.shares[k] * 100); });
      out.push("<p class=\"hia-hint\">Weights, in whole points (normalised): " + keys.map(function (k, i) { return esc(D.criteria.filter(function (x) { return x.id === k; })[0].name) + " " + whole[i]; }).join(", ") + ".</p>");
      out.push("<div class=\"hia-scroll\" role=\"region\" aria-label=\"Totals\" tabindex=\"0\"><table class=\"hia-crit\"><thead><tr><th scope=\"col\">Option</th><th scope=\"col\">Total</th><th scope=\"col\">Low</th><th scope=\"col\">High</th></tr></thead><tbody>" + r.rows.map(function (row) { return "<tr><th scope=\"row\">" + esc(row.label || row.id) + (row.eligible ? "" : " <span class=\"hia-hint\">(not weighted)</span>") + "</th><td>" + (row.total === null ? "Not computed" : row.total.toFixed(1)) + "</td><td>" + (row.low === null ? "" : row.low.toFixed(1)) + "</td><td>" + (row.high === null ? "" : row.high.toFixed(1)) + "</td></tr>"; }).join("") + "</tbody></table></div>");
      if (r.ranked && !r.bounded) {
        var el = r.rows.filter(function (x) { return x.eligible; }), sens = H.sensitivity(el, r.raw);
        out.push("<p>" + (sens.stable ? "Across the tests (each weight x0.8 and x1.2, each criterion left out), the first option stays first." : "In these tests the first option changes: " + sens.tests.filter(function (t) { return t.changed; }).map(function (t) { var n = D.criteria.filter(function (x) { return x.id === t.k; })[0].name; return esc(t.kind === "leave-out" ? n + " left out" : n + " x" + t.factor); }).join("; ") + ".") + "</p>");
        if (el.length >= 2) { var A = r.rows.filter(function (x) { return x.id === r.order[0]; })[0], B = r.rows.filter(function (x) { return x.id === r.order[1]; })[0];
          var sw = keys.map(function (k) { var s = H.switchPoint(A.vals, B.vals, r.raw, k); return s.kind === "crossing" ? esc(D.criteria.filter(function (x) { return x.id === k; })[0].name) + " at " + (s.share * 100).toFixed(1) + " points of 100" : null; }).filter(Boolean);
          out.push("<p>Where the first two swap places, other weights held: " + (sw.length ? sw.join("; ") : "no single weight change makes them swap") + ".</p>"); }
      }
      if (r.overlap && r.overlap.length) out.push("<p>Overlapping ranges: " + r.overlap.map(function (p) { return p.map(function (id) { var o = c.options.filter(function (x) { return x.id === id; })[0]; return esc(o.label || id); }).join(" and "); }).join("; ") + ".</p>");
    }
    var stale = H.stale(a.compare.reviewed, H.compareInputs(c));
    out.push("<p class=\"hia-row\"><button type=\"button\" class=\"btn btn--ghost\" id=\"hia-cmp-rev\">Mark this comparison as reviewed</button> <span class=\"hia-hint\">" + (a.compare.reviewed ? (stale ? "Changed since it was reviewed on " + esc(a.compare.reviewed.on) + "." : "Reviewed on " + esc(a.compare.reviewed.on) + ".") : "Not reviewed yet.") + "</span></p>");
    box.innerHTML = out.join("");
    $("#hia-cmp-rev").onclick = function () { st.cur.compare.reviewed = { rev: H.rev(H.compareInputs(H.clean(st.cur, KNOWN))), on: today() }; touch(); status("Marked as reviewed. Any later change will be flagged."); };
  }
  function shortlist() {
    var box = $("#hia-shortlist"); if (!box) return; var ids = [];
    try { var s = JSON.parse(sessionStorage.getItem("cs-solution-shortlist-v1") || "null"); if (s && Array.isArray(s.ids)) ids = s.ids; } catch (e) {}
    var q = new URLSearchParams(location.search).get("solutions"); if (q) ids = q.split(",");
    ids = ids.filter(function (x) { return /^[A-Za-z0-9_-]{1,80}$/.test(x); }).slice(0, 3);
    if (!ids.length) return;
    box.innerHTML = ids.map(function (x) { return "<a href=\"/solutions/#" + esc(x) + "\">" + esc(x.replace(/[-_]/g, " ")) + "</a>"; }).join(", ") + " <button type=\"button\" class=\"btn btn--ghost\" id=\"hia-use-sl\">Add these as options</button>";
    $("#hia-use-sl").onclick = function () { ensure(); var have = st.cur.options.map(function (o) { return o.solutionId; }); ids.forEach(function (x) { if (have.indexOf(x) < 0 && st.cur.options.length < 3) st.cur.options.push({ id: nid("o", st.cur.options), label: x.replace(/[-_]/g, " "), solutionId: x, gates: {}, cells: {}, costs: {} }); }); st.cur.solutionIds = ids; touch(); lists(); status("Added as options. Rename them, and add current practice as the reference."); };
  }

  // ---------- D ----------
  function warnOut() {
    var a = st.cur, ch = $("#hia-chain"); if (!ch) return; if (!a) return;
    var w = H.clean(a, KNOWN).warning, c = H.chain(w), name = function (k) { return D.stages.filter(function (s) { return s.id === k; })[0].name; };
    ch.innerHTML = c.first ? "<p class=\"hia-reading\"><b>Earliest step not yet " + (w.mode === "event" ? "observed" : "arranged") + ": " + esc(name(c.first)) + ".</b> Later steps working does not make up for it.</p>" + (c.gaps.length > 1 ? "<p>Other steps still open: " + c.gaps.slice(1).map(function (g) { return esc(name(g.k)); }).join(", ") + ".</p>" : "") + (c.untested.length ? "<p>Arranged but with no test recorded: " + c.untested.map(name).map(esc).join(", ") + ".</p>" : "") : "<p class=\"hia-reading\"><b>Every step is " + (w.mode === "event" ? "observed" : "arranged") + ".</b></p>" + (c.untested.length ? "<p>Arranged but with no test recorded: " + c.untested.map(name).map(esc).join(", ") + ".</p>" : "");
    var m = H.margin(w.times.received, w.times.required, w.times.prep), mb = $("#hia-margin");
    mb.textContent = m.state === "unknown" ? m.why : m.state === "inconsistent" ? m.why : m.state === "shortfall" ? "Shortfall: " + Math.round(-m.margin) + " minutes short of the preparation time needed (" + Math.round(m.available) + " minutes available)." : "Margin: " + Math.round(m.margin) + " minutes beyond the preparation time.";
    var r = H.reach(w.reach), rb = $("#hia-reach");
    rb.innerHTML = r.state === "none" ? "" : (r.flags || []).map(esc).join(" ") + (r.state === "ok" ? " " + r.channels.map(function (x) { return esc(x.label || x.id) + ": " + (x.state === "small" ? "a small count, not shown" : x.state === "ok" ? Math.round(x.rate * 1000) / 10 + "%" : x.state === "unknown" ? "not known" : x.state === "different-denominator" ? "a different group, not comparable" : "not valid"); }).join("; ") + (r.any && r.any.state === "ok" ? ". Any channel: " + Math.round(r.any.rate * 1000) / 10 + "%, " + r.any.missed + " people not reached." : r.any && r.any.state === "small" ? ". Any channel: a small count, not shown." : "") : "");
    var pr = $("#hia-protocol"); if (!pr) return;
    var S = w.stages, rows = D.stages.map(function (s) { var x = S[s.id] || {}; return "<tr><th scope=\"row\">" + esc(s.name) + "</th><td>" + esc(x.role || "Not set") + "</td><td>" + esc(x.fallback || "Not set") + "</td><td>" + esc(x.plan ? D.warn.plan[x.plan] : "Not answered") + "</td></tr>"; }).join("");
    pr.innerHTML = w.action ? "<p class=\"hia-draft\"><b>Draft for local approval.</b> Not an official protocol until the responsible authority approves it.</p><p><b>Action:</b> " + esc(w.action) + (w.group ? " for " + esc(w.group) : "") + ". <b>Starts from:</b> " + esc(w.source || "Not set") + ". <b>Trigger:</b> " + esc(w.trigger || "Not known; to be set by the responsible authority") + ". <b>Activated by:</b> " + esc(w.role || "Not set") + ".</p><div class=\"hia-scroll\" role=\"region\" aria-label=\"Draft protocol\" tabindex=\"0\"><table class=\"hia-crit\"><thead><tr><th scope=\"col\">Step</th><th scope=\"col\">Role</th><th scope=\"col\">Fallback</th><th scope=\"col\">Status</th></tr></thead><tbody>" + rows + "</tbody></table></div>" : "<p class=\"hia-hint\">Name the protective action above to draft the protocol.</p>";
  }

  // ---------- E ----------
  function indFilter() {
    var q = ($("#hia-isearch") || {}).value || "", f = { domain: ($("#hia-idomain") || {}).value, sector: ($("#hia-isector") || {}).value, level: ($("#hia-ilevel") || {}).value, burden: ($("#hia-iburden") || {}).value };
    var hit = H.search(D.indicators, q, f).map(function (d) { return d.id; });
    $$(".hia-ind").forEach(function (li) { li.hidden = hit.indexOf(li.id) < 0; });
    var c = $("#hia-icount"); if (c) c.textContent = hit.length + " of " + D.indicators.length + " definitions shown.";
  }
  function indPlan() {
    var box = $("#hia-iplan"), a = st.cur; if (!box) return;
    var sec = a && a.sector, sug = H.suggest(D.indicators, sec), sb = $("#hia-suggest");
    if (sb) sb.innerHTML = "A small set to start from" + (sec ? " for " + esc(D.sectors.filter(function (s) { return s.slug === sec; })[0].name.toLowerCase()) : "") + ": " + sug.map(function (id) { return "<a href=\"#" + id + "\">" + esc(D.indicators.filter(function (d) { return d.id === id; })[0].name) + "</a>"; }).join("; ") + ". <button type=\"button\" class=\"btn btn--ghost\" id=\"hia-sug-add\">Add these three</button>";
    var b = $("#hia-sug-add"); if (b) b.onclick = function () { sug.forEach(addInd); };
    var sel = a ? a.indicators.selected : [];
    $$("[data-ind-add]").forEach(function (btn) { btn.hidden = false; var on = sel.indexOf(btn.getAttribute("data-ind-add")) >= 0; btn.textContent = on ? "In my measurement plan" : "Add to my measurement plan"; btn.disabled = on; });
    if (!sel.length) { box.innerHTML = "<p>No measures chosen yet.</p>"; return; }
    box.innerHTML = sel.map(function (id) { var d = D.indicators.filter(function (x) { return x.id === id; })[0], p = a.indicators.plan[id] || {}, f = function (k, l, t) { return "<p class=\"hia-f\"><label for=\"ip-" + id + "-" + k + "\">" + esc(l) + "</label><input id=\"ip-" + id + "-" + k + "\" type=\"" + (t || "text") + "\" maxlength=\"160\" data-ip=\"" + id + "|" + k + "\" value=\"" + esc(p[k] || "") + "\"></p>"; };
      var calc = d.calc === "proportion" ? [["numerator", "Numerator"], ["denominator", "Denominator"]] : d.calc === "gap" ? [["n1", "Group 1 numerator"], ["d1", "Group 1 denominator"], ["n2", "Group 2 numerator"], ["d2", "Group 2 denominator"]] : d.calc === "change" ? [["before", "Before"], ["unitBefore", "Unit before"], ["after", "After"], ["unitAfter", "Unit after"]] : [];
      return "<div class=\"cs-row hia-it\"><h3 class=\"hia-ct\"><a href=\"#" + id + "\">" + esc(d.name) + "</a></h3><p class=\"hia-hint\">Unit: " + esc(d.unit) + ".</p>" +
        "<p class=\"hia-f hia-f--s\"><label for=\"ip-" + id + "-baseline\">Baseline</label><select id=\"ip-" + id + "-baseline\" data-ip=\"" + id + "|baseline\"><option value=\"pending\"" + (p.baseline !== "set" ? " selected" : "") + ">Pending</option><option value=\"set\"" + (p.baseline === "set" ? " selected" : "") + ">Set by the team</option></select></p>" +
        f("baselineNote", "Baseline: how and when it is measured") + f("schedule", "Collected when") + f("institution", "Institution responsible") + f("collector", "Collects it (a role)") + f("reviewer", "Reviews it (a role)") + f("next", "Next review", "date") + f("ifOff", "If it moves the wrong way, what changes") +
        (calc.length ? "<details><summary>Calculate from your own figures</summary><div class=\"hia-calc\" data-calc=\"" + id + "\">" + calc.map(function (c) { return "<p class=\"hia-f hia-f--s\"><label for=\"cc-" + id + "-" + c[0] + "\">" + esc(c[1]) + "</label><input id=\"cc-" + id + "-" + c[0] + "\" type=\"text\" inputmode=\"" + (/unit/i.test(c[0]) ? "text" : "decimal") + "\" data-cc=\"" + c[0] + "\"></p>"; }).join("") + "<p class=\"hia-out\" role=\"status\"></p></div><p class=\"hia-hint\">These figures are not saved: they are a working calculation.</p></details>" : "") +
        "<p class=\"hia-row\"><button type=\"button\" class=\"btn btn--ghost\" data-ind-del=\"" + id + "\">Remove from my plan</button></p></div>"; }).join("");
  }
  function addInd(id) { ensure(); if (st.cur.indicators.selected.indexOf(id) < 0) { if (st.cur.indicators.selected.length >= 12) { status("At most 12 measures."); return; } st.cur.indicators.selected.push(id); } touch(); status("Added to your measurement plan."); }
  document.addEventListener("click", function (e) { var t = e.target, id;
    if ((id = t.getAttribute && t.getAttribute("data-ind-add"))) addInd(id);
    if ((id = t.getAttribute && t.getAttribute("data-ind-del"))) { st.cur.indicators.selected = st.cur.indicators.selected.filter(function (x) { return x !== id; }); delete st.cur.indicators.plan[id]; touch(); }
    if (t.hasAttribute && t.hasAttribute("data-hia-print")) window.print(); });
  document.addEventListener("input", function (e) { var t = e.target, g;
    if ((g = t.getAttribute && t.getAttribute("data-ip"))) { var s = g.split("|"), P = st.cur.indicators.plan; P[s[0]] = P[s[0]] || {}; P[s[0]][s[1]] = t.value; st.dirty = true; if (st.cur) st.cur.updated = today(); bar(); }
    if (t.getAttribute && t.getAttribute("data-cc")) { var box = t.closest("[data-calc]"), d = D.indicators.filter(function (x) { return x.id === box.getAttribute("data-calc"); })[0], inp = {}; $$("[data-cc]", box).forEach(function (x) { inp[x.getAttribute("data-cc")] = x.value; });
      var r = H.compute(d, inp), o = $(".hia-out", box); o.textContent = r.state === "ok" ? (d.calc === "proportion" ? "Result: " + (Math.round(r.value * 1000) / 10) + "%" : "Result: " + (Math.round(r.value * 10) / 10) + " " + r.unit) : r.state === "missing" ? "Enter every figure; a blank is never read as zero." : r.why || (r.state === "invalid" ? "A figure is not a valid number." : "Cannot be computed."); }
    if (t.id === "hia-isearch") indFilter(); });
  document.addEventListener("change", function (e) { var t = e.target, g;
    if ((g = t.getAttribute && t.getAttribute("data-ip")) && t.tagName === "SELECT") { var s = g.split("|"), P = st.cur.indicators.plan; P[s[0]] = P[s[0]] || {}; P[s[0]][s[1]] = t.value; touch(); }
    if (/^hia-i(domain|sector|level|burden)$/.test(t.id)) indFilter(); });

  // ---------- the note ----------
  function noteOut() {
    var box = $("#hia-note"), flds = $("#hia-note-fields"); if (!box) return;
    var a = st.cur, n = a ? H.note(H.clean(a, KNOWN), { domainIds: D.domains.map(function (d) { return d.id; }) }) : { blank: true };
    if (flds) flds.hidden = !!n.blank;
    var sel = $("#hia-note-selected"); if (sel && a) { var v = a.note.selected; sel.innerHTML = "<option value=\"\">Not chosen yet</option>" + a.options.map(function (o) { return "<option value=\"" + esc(o.id) + "\"" + (o.id === v ? " selected" : "") + ">" + esc(o.label || o.id) + "</option>"; }).join(""); }
    if (n.blank) return; // the static blank state stays
    var opt = function (id) { var o = a.options.filter(function (x) { return x.id === id; })[0]; return o ? o.label || o.id : ""; };
    var li = function (x) { return "<li>" + x + "</li>"; }, ch = n.changes;
    box.innerHTML = "<div class=\"cs-card hia-notebody\">" + (n.stale ? "<p class=\"hia-warn\">This note changed after it was marked as reviewed. Review it again before sharing.</p>" : "") + (n.compareStale ? "<p class=\"hia-warn\">The comparison changed after it was reviewed; its reading may no longer hold.</p>" : "") +
      "<h2>" + esc(a.title || a.keep || "Heat investment assessment") + "</h2><p class=\"hia-hint\">Method version " + esc(n.method) + ". Last changed " + esc(a.updated) + ".</p>" +
      "<h3 class=\"hia-h3\">The decision</h3><p>" + esc(n.decision || "Not entered.") + "</p><ul class=\"he-list\">" + li("What needs to keep working: " + esc(a.keep || "not entered")) + li("Current practice: " + esc(n.scope.current || "not entered")) + li("Time horizon: " + esc(n.scope.horizon || "not entered")) + (a.sector ? li("Sector: " + esc(D.sectors.filter(function (s) { return s.slug === a.sector; })[0].name)) : "") + "</ul>" +
      "<h3 class=\"hia-h3\">Design changes</h3>" + (ch.accepted.length ? "<p>Accepted by the team:</p><ul class=\"he-list\">" + ch.accepted.map(function (c) { return li(esc(c.proposed || c.barrier) + (c.owner ? " (decides: " + esc(c.owner) + ")" : "") + (c.budget ? " (budget: " + esc(c.budget) + ")" : "")); }).join("") + "</ul>" : "<p>None accepted yet.</p>") + (ch.open.length ? "<p>Still open: " + ch.open.length + ".</p>" : "") + (ch.declined.length ? "<p>Declined, with reasons recorded: " + ch.declined.length + ".</p>" : "") +
      "<p>Whose experience is missing: " + esc(ch.missing || "not entered") + "</p>" + (n.questions.length ? "<p>Questions still to answer: " + n.questions.length + ".</p>" : "") + (n.reviews.length ? "<p>Conflicting evidence to review: " + n.reviews.length + ".</p>" : "") +
      "<h3 class=\"hia-h3\">Options</h3>" + (n.options.length ? "<ul class=\"he-list\">" + n.options.map(function (o) { return li(esc(o.label || o.id) + (o.current ? " (current practice)" : "")); }).join("") + "</ul><p>Selected by the team: " + esc(opt(n.selected) || "not yet") + (n.reason ? ". Why: " + esc(n.reason) : "") + "</p>" + (n.dissent ? "<p>Disagreement recorded: " + esc(n.dissent) + "</p>" : "") : "<p>No options entered.</p>") +
      "<h3 class=\"hia-h3\">Warning to action</h3>" + (n.warning ? "<p>" + (n.warning.first ? "Earliest step not yet arranged: " + esc(D.stages.filter(function (s) { return s.id === n.warning.first; })[0].name) + ". " : "Every step arranged. ") + "Trigger: " + esc(n.warning.trigger || "not known") + ".</p>" : "<p>Not reviewed.</p>") +
      "<h3 class=\"hia-h3\">What will be measured</h3>" + (n.indicators.length ? "<ul class=\"he-list\">" + n.indicators.map(function (i) { var d = D.indicators.filter(function (x) { return x.id === i.id; })[0]; return li(esc(d ? d.name : i.id) + ": baseline " + (i.plan && i.plan.baseline === "set" ? "set" : "pending") + (i.plan && i.plan.institution ? ", " + esc(i.plan.institution) : "")); }).join("") + "</ul>" : "<p>Nothing chosen.</p>") +
      "<h3 class=\"hia-h3\">Next</h3><p>" + esc(n.next.action || "Not entered") + (n.next.role ? " (" + esc(n.next.role) + ")" : "") + (n.next.date ? ", by " + esc(n.next.date) : "") + "</p>" +
      (n.gaps.length ? "<h3 class=\"hia-h3\">Still missing</h3><ul class=\"he-list\">" + n.gaps.map(function (g) { return li(esc(g)); }).join("") + "</ul>" : "") +
      "<p class=\"hia-hint\">" + (a.note.reviewed ? "Marked as reviewed on " + esc(a.note.reviewed.on) + "." : "Not marked as reviewed.") + " Built only from what the team entered. Not a validated assessment.</p></div>";
  }
  function wireNote() {
    var rv = $("#hia-reviewed"); if (rv) rv.onclick = function () { if (!st.cur) return; st.cur.note.reviewed = { rev: H.rev(H.noteInputs(H.clean(st.cur, KNOWN))), on: today() }; touch(); status("Marked as reviewed. Any later change will be flagged."); };
    var nj = $("#hia-note-json"); if (nj) nj.onclick = function () { if (!st.cur) return; var c = H.clean(st.cur, KNOWN); download(JSON.stringify({ format: H.FORMAT, version: H.SCHEMA, draft: "Draft for local review", note: H.note(c, { domainIds: D.domains.map(function (d) { return d.id; }) }), assessments: [c] }, null, 1), "heat-investment-note.json", "application/json"); };
    var pd = $("#hia-plan-diff"); if (pd) pd.onclick = function () {
      var out = $("#hia-plan-out"), a = st.cur; if (!a) return;
      var ids = [a.actionId].concat(a.options.filter(function (o) { return o.id === a.note.selected; }).map(function (o) { return o.leverId; })).filter(function (x) { return x && D.levers.some(function (l) { return l.id === x; }); });
      if (!ids.length) { out.innerHTML = "<p>No plan action is linked. Start the assessment from an action in Plan a response to link one.</p>"; return; }
      var raw = null; try { raw = localStorage.getItem("bth-plan-v1"); } catch (e) { out.innerHTML = "<p>This browser does not allow reading the plan.</p>"; return; }
      var plan; try { plan = raw ? JSON.parse(raw) : { levers: [] }; } catch (e) { out.innerHTML = "<p>The plan saved in this browser could not be read, so nothing is changed.</p>"; return; }
      if (plan && ((typeof plan.version === "number" && plan.version > 1) || (typeof plan.schema === "number" && plan.schema > 1))) { out.innerHTML = "<p>The plan in this browser was saved by a newer version of the plan page, so nothing is changed.</p>"; return; }
      if (!plan || !Array.isArray(plan.levers)) { out.innerHTML = "<p>The plan saved in this browser could not be read, so nothing is changed.</p>"; return; }
      var df = H.planDiff(plan, ids), t = function (id) { return D.levers.filter(function (l) { return l.id === id; })[0].title; };
      out.innerHTML = (df.add.length ? "<p>Would add to your plan: " + df.add.map(t).map(esc).join("; ") + ".</p>" : "<p>Nothing to add.</p>") + (df.already.length ? "<p>Already in your plan, left as it is: " + df.already.map(t).map(esc).join("; ") + ".</p>" : "") + (df.add.length ? "<p class=\"hia-row\"><button type=\"button\" class=\"btn\" id=\"hia-plan-ok\">Add to my plan</button></p>" : "");
      var ok = $("#hia-plan-ok"); if (ok) ok.onclick = function () {
        var again; try { again = JSON.parse(localStorage.getItem("bth-plan-v1") || "{\"levers\":[]}"); } catch (e) { out.innerHTML = "<p>Not added: the plan could not be read.</p>"; return; }
        var d2 = H.planDiff(again, ids); again.levers = (again.levers || []).concat(d2.add); var text = JSON.stringify(again);
        try { localStorage.setItem("bth-plan-v1", text); } catch (e) { out.innerHTML = "<p>Not added: this browser refused to store the plan.</p>"; return; }
        out.innerHTML = localStorage.getItem("bth-plan-v1") === text ? "<p>Added to your plan: " + d2.add.map(t).map(esc).join("; ") + ". <a href=\"/plan/\">Open Plan a response</a></p>" : "<p>Not added: what was stored does not match.</p>";
      };
    };
  }

  // ---------- the home page: quick route and links from the plan ----------
  function home() {
    $$("[data-quick] input[type=radio]").forEach(function (r) { r.addEventListener("change", function () { var box = $("[data-follow-for=\"" + r.closest("[data-quick]").getAttribute("data-quick") + "\"]"); box.innerHTML = "<p><b>Next question:</b> " + esc(r.getAttribute("data-follow")) + " <a href=\"" + esc(r.getAttribute("data-mod")) + "\">Continue there</a></p>"; }); });
    var act = new URLSearchParams(location.search).get("action"), from = $("#hia-from");
    if (act && from) { var l = D.levers.filter(function (x) { return x.id === act; })[0]; if (l) { from.hidden = false;
      var qc = null; try { var p = JSON.parse(localStorage.getItem("bth-plan-v1") || "null"); qc = p && Array.isArray(p.investChecks) ? p.investChecks.filter(function (c) { return c && c.leverId === act; })[0] : null; } catch (e) {}
      from.textContent = "Started from the plan action: " + l.title + "." + (qc ? " Its quick check is in Plan a response and is read from there, not copied." : ""); } }
  }

  // ---------- the funding case review (Phase 5.3): one optional part of the same assessment ----------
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

  function render() { fill(); lists(); bar(); if (PAGE === "indicators") indFilter(); }
  function start() {
    load();
    var want = st.last && st.list.filter(function (a) { return a.id === st.last.id; })[0];
    if (want) { st.cur = JSON.parse(JSON.stringify(want)); status(st.store === "work" ? "Opened your last assessment from this browser." : ""); }
    wireBar(); wireNote();
    $$(".hia-js").forEach(function (x) { x.hidden = false; }); $$("[data-hia-print]").forEach(function (x) { x.hidden = false; });
    var bind = function (id, arr, max, make) { var b = $(id); if (b) { b.hidden = false; b.onclick = function () { addItem(arr, max, make); }; } };
    bind("#hia-add-group", "groups", 12, function (l) { return { id: nid("g", l), label: "" }; });
    bind("#hia-add-period", "periods", 24, function (l) { return { id: nid("p", l), label: "" }; });
    bind("#hia-add-option", "options", 3, function (l) { return { id: nid("o", l), label: "", current: !l.length, gates: {}, cells: {}, costs: {} }; });
    bind("#hia-add-channel", "warning.reach.channels", 8, function (l) { return { id: nid("ch", l), label: "" }; });
    if (PAGE === "home") home();
    if (PAGE === "compare") shortlist();
    if (PAGE === "review") wireReview();
    // the saved route lets /my/ resume here; it moves only with an explicit save
    render();
  }
  start();
}());
