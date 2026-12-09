// Common Shade: the national workbook (/plan/national/). The team's entries stay in this browser (localStorage);
// the country can come from the address (?country=). Rules and exports are in national-core.js; the checked records
// for each country come from the builder as window.NHS. Without JavaScript the page shows the blank worksheet.
(function () {
  "use strict";
  var N = window.CSNational, D = window.NHS, root = document.getElementById("nhs-app");
  if (!N || !D || !root) return;
  var KEY = "cs-national-workbook", state;
  function load() { try { return N.clean(JSON.parse(localStorage.getItem(KEY) || "{}")); } catch (e) { return N.clean({}); } }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* private window: the page still works for this visit */ } }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;" }[c]; }); }
  function opt(v, label, sel) { return '<option value="' + esc(v) + '"' + (v === sel ? " selected" : "") + ">" + esc(label) + "</option>"; }
  state = load();
  var q = new URLSearchParams(location.search).get("country");
  if (q && D.countries.some(function (c) { return c.slug === q; })) state.country = q;
  if (!state.actions.length) state.actions.push(N.clean({ actions: [{}] }).actions[0]);
  var status = document.getElementById("nhs-status");
  function say(t) { if (status) status.textContent = t; }

  function country() { for (var i = 0; i < D.countries.length; i++) if (D.countries[i].slug === state.country) return D.countries[i]; return null; }
  function records(lever) {
    var c = country(); if (!c || !lever) return "";
    var l = c.levers[lever]; if (!l) return "";
    if (l.state === "unexamined") return '<p class="sol-note">' + esc(D.words.unexamined) + "</p>";
    if (!l.entries.length) return '<p class="sol-note">' + esc(D.words.none) + "</p>";
    return '<div class="cs-note cs-note--example"><p class="cs-note__label">' + esc(D.words.checked) + "</p><ul>" + l.entries.map(function (e) { return "<li>" + esc(e.text) + (e.holder ? ' <span class="sol-note">' + esc(D.words.held) + " " + esc(e.holder) + "</span>" : "") + "</li>"; }).join("") + "</ul></div>";
  }
  function money(a) {
    var cur = state.currency ? " " + state.currency : "";
    return "<dl class=\"nhs-sum\"><div><dt>Lifecycle cost</dt><dd>" + esc(N.fmt(N.lifecycle(a))) + (N.lifecycle(a) != null ? esc(cur) : "") + "</dd></div><div><dt>Cost per person covered</dt><dd>" + esc(N.fmt(N.perPerson(a))) + (N.perPerson(a) != null ? esc(cur) : "") + "</dd></div></dl>";
  }
  function field(i, k, label, val, type, hint) {
    var id = "nhs-" + i + "-" + k;
    return '<p class="nhs-f"><label for="' + id + '">' + esc(label) + "</label>" + (hint ? '<span class="sol-note" id="' + id + '-h">' + esc(hint) + "</span>" : "") +
      (type === "area" ? '<textarea id="' + id + '" data-i="' + i + '" data-k="' + k + '" rows="2"' + (hint ? ' aria-describedby="' + id + '-h"' : "") + ">" + esc(val) + "</textarea>"
        : '<input id="' + id + '" data-i="' + i + '" data-k="' + k + '" type="text"' + (type === "num" ? ' inputmode="decimal"' : "") + ' value="' + esc(val == null ? "" : val) + '"' + (hint ? ' aria-describedby="' + id + '-h"' : "") + ">") + "</p>";
  }
  function sel(i, k, label, val, options) {
    var id = "nhs-" + i + "-" + k;
    return '<p class="nhs-f"><label for="' + id + '">' + esc(label) + '</label><select id="' + id + '" data-i="' + i + '" data-k="' + k + '">' + opt("", "Not chosen", val) + options.map(function (o) { return opt(o[0], o[1], val); }).join("") + "</select></p>";
  }
  function action(a, i) {
    var types = N.TYPES.map(function (t) { return [t, N.TYPE_NAME[t]]; });
    return '<li class="cs-card nhs-act" data-n="' + i + '"><h3 class="nhs-act__h">Action ' + (i + 1) + "</h3>" +
      field(i, "name", "What the action is", a.name) +
      sel(i, "lever", "Lever it belongs to", a.lever, D.levers.map(function (l) { return [l.id, l.name]; })) +
      '<div data-rec="' + i + '">' + records(a.lever) + "</div>" +
      sel(i, "type1", "Main intervention type", a.type1, types) + sel(i, "type2", "Second type, if mixed", a.type2, types) +
      sel(i, "ready", "Readiness, as the team sees it", a.ready, N.READY.map(function (r) { return [r, N.READY_NAME[r]]; })) +
      '<fieldset class="nhs-g"><legend>Costs, on the team\'s own figures</legend>' + field(i, "capex", "Capital cost (CAPEX)", a.capex, "num") + field(i, "opex", "Running cost a year (OPEX)", a.opex, "num") + field(i, "years", "Years it runs", a.years, "num") + field(i, "people", "People it is expected to cover", a.people, "num") + '<div data-sum="' + i + '" aria-live="polite">' + money(a) + "</div></fieldset>" +
      '<fieldset class="nhs-g"><legend>Who does what (the team\'s own roles)</legend>' + N.RACI.map(function (r) { return field(i, "raci." + r[0], r[1], a.raci[r[0]]); }).join("") + "</fieldset>" +
      '<fieldset class="nhs-g"><legend>Budget and planning integration</legend>' + N.CHECK.map(function (c) { return field(i, "check." + c[0], c[1], a.check[c[0]], "area", c[2]); }).join("") + "</fieldset>" +
      field(i, "note", "Notes", a.note, "area") +
      '<p><button type="button" class="btn btn--ghost" data-remove="' + i + '">Remove this action</button></p></li>';
  }
  function render() {
    root.innerHTML =
      '<div class="cs-card nhs-top">' +
      '<p class="nhs-f"><label for="nhs-country">Country</label><select id="nhs-country">' + opt("", "Not chosen", state.country) + D.countries.map(function (c) { return opt(c.slug, c.name, state.country); }).join("") + "</select></p>" +
      '<p class="nhs-f"><label for="nhs-place">City, county or district</label><input id="nhs-place" type="text" value="' + esc(state.place) + '"></p>' +
      '<p class="nhs-f"><label for="nhs-currency">Currency the team works in</label><input id="nhs-currency" type="text" value="' + esc(state.currency) + '" aria-describedby="nhs-currency-h"><span class="sol-note" id="nhs-currency-h">' + esc(D.words.currency) + "</span></p>" +
      (country() ? '<p class="sol-note"><a href="/countries/' + esc(state.country) + '/#stage-by-stage">' + esc(D.words.see) + " " + esc(country().name) + "</a></p>" : "") + "</div>" +
      '<ol class="nhs-acts">' + state.actions.map(action).join("") + "</ol>" +
      '<p><button type="button" class="btn" id="nhs-add">Add an action</button></p>';
  }
  function set(i, k, v) {
    var a = state.actions[i]; if (!a) return;
    if (k.indexOf(".") > 0) { var p = k.split("."); a[p[0]][p[1]] = v; } else a[k] = v;
    state.actions[i] = N.clean({ actions: [a] }).actions[0];
    if (k === "lever") { var r = root.querySelector('[data-rec="' + i + '"]'); if (r) r.innerHTML = records(state.actions[i].lever); }
    var s = root.querySelector('[data-sum="' + i + '"]'); if (s) s.innerHTML = money(state.actions[i]);
    save();
  }
  root.addEventListener("input", function (e) {
    var t = e.target;
    if (t.id === "nhs-place") { state.place = t.value; save(); return; }
    if (t.id === "nhs-currency") { state.currency = t.value; save(); state.actions.forEach(function (a, i) { var s = root.querySelector('[data-sum="' + i + '"]'); if (s) s.innerHTML = money(a); }); return; }
    if (t.dataset.k && t.tagName !== "SELECT") set(+t.dataset.i, t.dataset.k, t.value);
  });
  root.addEventListener("change", function (e) {
    var t = e.target;
    if (t.id === "nhs-country") { state.country = t.value; save(); render(); var u = new URL(location.href); if (t.value) u.searchParams.set("country", t.value); else u.searchParams.delete("country"); history.replaceState(null, "", u); document.getElementById("nhs-country").focus(); return; }
    if (t.dataset.k && t.tagName === "SELECT") set(+t.dataset.i, t.dataset.k, t.value);
  });
  root.addEventListener("click", function (e) {
    var t = e.target.closest("button"); if (!t) return;
    if (t.id === "nhs-add") { state.actions.push(N.clean({ actions: [{}] }).actions[0]); save(); render(); var f = document.getElementById("nhs-" + (state.actions.length - 1) + "-name"); if (f) f.focus(); say("Action " + state.actions.length + " added."); }
    if (t.dataset.remove != null) { state.actions.splice(+t.dataset.remove, 1); if (!state.actions.length) state.actions.push(N.clean({ actions: [{}] }).actions[0]); save(); render(); document.getElementById("nhs-add").focus(); say("Action removed."); }
  });
  function download(name, type, text) {
    var b = new Blob([text], { type: type }), u = URL.createObjectURL(b), a = document.createElement("a");
    a.href = u; a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(u); }, 1000);
  }
  var tools = document.getElementById("nhs-tools");
  if (tools) {
    tools.hidden = false;
    tools.addEventListener("click", function (e) {
      var t = e.target.closest("button"); if (!t) return;
      var aud = (document.getElementById("nhs-aud") || {}).value || "budget";
      if (t.id === "nhs-md") { download("heat-plan-actions.md", "text/markdown", N.markdown(state, aud)); say("Markdown file prepared."); }
      if (t.id === "nhs-json") { download("heat-plan-actions.json", "application/json", JSON.stringify(N.clean(state), null, 1)); say("JSON file prepared."); }
      if (t.id === "nhs-print") window.print();
      if (t.id === "nhs-clear" && window.confirm("Clear every entry in this browser?")) { state = N.clean({ country: state.country }); state.actions.push(N.clean({ actions: [{}] }).actions[0]); save(); render(); say("Cleared."); }
    });
  }
  var blank = document.getElementById("nhs-blank"); if (blank) blank.hidden = true;
  render();
})();
