// Who can act? One small sum and a reminder when the rules are due to be read again. Nothing typed is stored or sent.
(function () {
  "use strict";
  var root = document.getElementById("wca"), C = window.CS_MIT, V = window.CS_MITV; if (!root || !C || !V) return;
  var D = JSON.parse(document.getElementById("wca-data").textContent), f = document.getElementById("wca-sum"), out = document.getElementById("wca-out"), tag = document.getElementById("wca-tag");
  Array.prototype.forEach.call(root.querySelectorAll(".wtr-js"), function (n) { n.hidden = false; });
  function run() { var g = function (k) { return f.elements[k].value; }, h = D.say(g("cost"), g("given"), g("paid")); if (out.innerHTML !== h) out.innerHTML = h; tag.textContent = ["cost", "given", "paid"].every(function (k) { return g(k) === D.ex[k]; }) ? D.made : D.yours; }
  D.say = function (cost, given, paid) { return V.sum(D.rec, cost, given, paid); };
  function reset() { ["cost", "given", "paid"].forEach(function (k) { f.elements[k].value = D.ex[k]; }); run(); }
  f.addEventListener("input", run); f.addEventListener("submit", function (e) { e.preventDefault(); }); document.getElementById("wca-reset").addEventListener("click", reset);
  var t = new Date(), today = C.iso(Date.UTC(t.getFullYear(), t.getMonth(), t.getDate()) / 864e5), s = C.fresh({ again: D.again }, today), n = document.getElementById("wca-fresh"); if (s === "again") { n.textContent = D.old; n.hidden = false; }
  window.addEventListener("pagehide", reset); window.addEventListener("pageshow", function (e) { if (e.persisted) reset(); }); reset();
})();
