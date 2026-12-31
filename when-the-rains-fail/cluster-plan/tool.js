// What can we agree today? Picks between written examples. Nothing is stored, sent or put in an address. An address ending in
// the name of one of the four examples opens that example, and nothing else is ever read from it.
(function () {
  "use strict";
  var root = document.getElementById("cpl"), V = window.CS_CPLV, data = document.getElementById("cpl-data"); if (!root || !V || !data) return;
  var T = JSON.parse(data.textContent), $ = function (s) { return root.querySelector(s); }, f = $("#cpl-form"), ids = Object.keys(T.cases), first = ids[0];
  Array.prototype.forEach.call(root.querySelectorAll(".wtr-js"), function (n) { n.hidden = false; });
  function fillPick(id) { f.elements.pick.innerHTML = T.cases[id].o.map(function (o) { return '<option value="' + o[0] + '">' + V.esc(o[1]) + "</option>"; }).join(""); $("#cpl-pick-l").textContent = T.cases[id].pick; }
  function show() { var id = f.elements.plan.value, x = { pick: f.elements.pick.value, view: f.elements.view.value, act: f.elements.act.value }, h = V.noteHtml(T.note, T.cases[id], x), n = $("#cpl-out"); if (n.innerHTML !== h) n.innerHTML = h; $("#cpl-tag").textContent = x.pick === T.cases[id].o[0][0] ? T.made : T.iff; }
  function set(id) { f.elements.plan.value = id; fillPick(id); f.elements.view.value = ""; f.elements.act.value = "ask"; show(); }
  function named() { var h = window.location.hash.slice(1); return ids.indexOf(h) >= 0 ? h : ""; }
  f.addEventListener("submit", function (e) { e.preventDefault(); });
  f.addEventListener("change", function (e) { if (e.target.name === "plan") set(e.target.value); else show(); $("#cpl-st").textContent = ""; });
  $("#cpl-print").addEventListener("click", function () { window.print(); });
  $("#cpl-reset").addEventListener("click", function () { set(first); $("#cpl-st").textContent = T.cleared; });
  window.addEventListener("hashchange", function () { if (named()) set(named()); });
  window.addEventListener("pagehide", function () { set(first); }); window.addEventListener("pageshow", function (e) { if (e.persisted) set(first); });
  set(named() || first);
})();
