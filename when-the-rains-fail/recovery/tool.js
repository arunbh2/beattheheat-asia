// Who is still going without? Counts typed here stay in the open page: nothing is stored, sent or put in an address.
(function () {
  "use strict";
  var root = document.getElementById("rec"), V = window.CS_CPLV, M = window.CS_MIT, data = document.getElementById("rec-data"); if (!root || !V || !data) return;
  var D = JSON.parse(data.textContent), T = D.TOOL, $ = function (s) { return root.querySelector(s); }, f = $("#rec-form"), s = $("#rec-stress");
  Array.prototype.forEach.call(root.querySelectorAll(".wtr-js"), function (n) { n.hidden = false; });
  function read() { var e = f.elements, x = { a: { asked: e.a_asked.value, used: e.a_used.value }, b: { asked: e.b_asked.value, used: e.b_used.value } }; T.facts.forEach(function (k) { x[k[0]] = e[k[0]].checked; }); return x; }
  function own(x) { return ["a", "b"].some(function (k) { return ["asked", "used"].some(function (q) { return x[k][q] !== String(D.EX[k][q]); }); }); }
  function put(n, h) { if (n.innerHTML !== h) n.innerHTML = h; }
  // the log, the dates and the return visit belong to the example, so someone's own figures never appear in it
  function show() { var x = read(), mine = own(x); put($("#rec-out"), V.reviewHtml(D, x, mine)); put($("#rec-log"), V.logHtml(D, mine ? D.EX : x)); $("#rec-tag").textContent = mine ? D.PAGE.tagYours : D.PAGE.tagMade; }
  function reset() { var e = f.elements; ["a", "b"].forEach(function (k) { ["asked", "used"].forEach(function (q) { e[k + "_" + q].value = D.EX[k][q]; }); }); T.facts.forEach(function (k) { e[k[0]].checked = true; }); s.elements.what.selectedIndex = 0; hard(); show(); }
  function hard() { put($("#rec-hard"), V.stress(D.STRESS, s.elements.what.value)); }
  [f, s].forEach(function (n) { n.addEventListener("submit", function (e) { e.preventDefault(); }); });
  f.addEventListener("input", show); f.addEventListener("change", show); s.addEventListener("change", hard);
  $("#rec-reset").addEventListener("click", function () { reset(); $("#rec-st").textContent = T.cleared; });
  $("#rec-print").addEventListener("click", function () { window.print(); });
  $("#rec-csv").addEventListener("click", function () { var x = read(), u = URL.createObjectURL(new Blob([M.csv(V.rows(D, x, own(x)))], { type: "text/csv;charset=utf-8" })), a = document.createElement("a"); a.href = u; a.download = T.file; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(u); }, 4000); $("#rec-st").textContent = T.saved; });
  window.addEventListener("pagehide", reset); window.addEventListener("pageshow", function (e) { if (e.persisted) reset(); }); reset();
})();
