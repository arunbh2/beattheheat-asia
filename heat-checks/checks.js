// Common Shade: the printable heat checks, on the pages that hold them (tools/build-heat-checks.js). The rules are
// window.CS_HC (checks-core.js). Nothing is stored or sent: answers stay in the form until the page is closed.
// Without JavaScript each check shows its worked example, and its sheet can be printed and filled in by hand.
(function () {
  "use strict";
  var C = window.CS_HC;
  if (!C) return;
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  var html = function (say) { return say.map(function (x) { return "<p><strong>" + esc(C.lead(x[0])) + "</strong> " + esc(x[1]) + "</p>"; }).join(""); };
  var values = function (scope, o) {
    Array.prototype.forEach.call(scope.querySelectorAll("input[name], select[name], textarea[name]"), function (el) { o[el.name] = el.value; });
    return o;
  };
  function read(form) {
    var a = { steps: [], rows: [], looks: [] };
    Array.prototype.forEach.call(form.querySelectorAll("[data-top]"), function (d) { values(d, a); });
    Array.prototype.forEach.call(form.querySelectorAll("[data-step]"), function (f) { a.steps.push(values(f, { id: f.getAttribute("data-step"), name: f.getAttribute("data-name"), ask: f.getAttribute("data-ask") || "" })); });
    Array.prototype.forEach.call(form.querySelectorAll("[data-row]"), function (t) { a.rows.push(values(t, {})); });
    Array.prototype.forEach.call(form.querySelectorAll("[data-look]"), function (t) { a.looks.push(values(t, {})); });
    return a;
  }
  Array.prototype.forEach.call(document.querySelectorAll("[data-hc]"), function (sec) {
    var id = sec.getAttribute("data-hc"), form = sec.querySelector("form"), out = sec.querySelector("[data-out]");
    if (!form || !out || !C.RUN[id]) return;
    var initial = form.innerHTML, label = sec.querySelector("[data-outlabel]"), exampleLabel = label ? label.textContent : "";
    // only the parts for the chosen route show (the break check)
    var route = function () {
      var s = form.elements.route; if (!s) return;
      Array.prototype.forEach.call(form.querySelectorAll("[data-only]"), function (el) { el.hidden = el.getAttribute("data-only").split(" ").indexOf(s.value) < 0; });
    };
    var go = function (own) { route(); out.innerHTML = html(C.SAY[id](C.RUN[id](read(form)))); if (label) label.textContent = own ? "Your answers" : exampleLabel; };
    form.addEventListener("submit", function (e) { e.preventDefault(); go(true); });
    form.addEventListener("change", function () { go(true); });
    sec.addEventListener("click", function (e) {
      var b = e.target.closest ? e.target.closest("button") : null;
      if (!b || !form.contains(b)) return;
      if (b.hasAttribute("data-run")) go(true);
      else if (b.hasAttribute("data-reset")) { form.innerHTML = initial; go(false); }
      else if (b.hasAttribute("data-clear")) {
        Array.prototype.forEach.call(form.querySelectorAll("input, textarea"), function (el) { el.value = ""; });
        Array.prototype.forEach.call(form.querySelectorAll("select"), function (el) { if (el.name !== "route") el.selectedIndex = 0; });
        go(true); var f = form.querySelector("input, select, textarea"); if (f) f.focus();
      } else if (b.hasAttribute("data-add")) {
        var body = form.querySelector("[data-rows]"), last = body.querySelector("[data-row]:last-child"), n = body.querySelectorAll("[data-row]").length + 1, row = last.cloneNode(true);
        Array.prototype.forEach.call(row.querySelectorAll("input, select"), function (el) { if (el.tagName === "INPUT") el.value = ""; else el.selectedIndex = 0; el.setAttribute("aria-label", el.getAttribute("aria-label").replace(/^Row \d+/, "Row " + n)); });
        body.appendChild(row); row.querySelector("input").focus();
      } else if (b.hasAttribute("data-print")) {
        sec.classList.add("uhr-printing"); document.body.classList.add("uhr-print");
        var fold = sec.querySelector("details"); if (fold) fold.open = true;
        var done = function () { sec.classList.remove("uhr-printing"); document.body.classList.remove("uhr-print"); window.removeEventListener("afterprint", done); };
        window.addEventListener("afterprint", done); window.print(); setTimeout(done, 1000);
      }
    });
    route();
  });
})();
