/* Common Shade: the Heat Finance Lab, the small script for the course pages (tools/build-heat-finance-lab.js).
   The first decision shows its consequence, a week's three views become tabs, and "Resume on this device" shows only
   when this browser holds saved work. Nothing is written or sent. Without it every page reads in full. */
(function () {
  "use strict";
  var KEY = "cs-c2c-v1";
  function saved() { try { var r = localStorage.getItem(KEY); return !!(r && JSON.parse(r).consent); } catch (e) { return false; } }

  // the first decision
  var outs = document.querySelectorAll("[data-first-out]"), next = document.querySelector("[data-first-next]");
  Array.prototype.forEach.call(document.querySelectorAll('input[name="c2c-first"]'), function (r) {
    r.addEventListener("change", function () {
      Array.prototype.forEach.call(outs, function (o) { o.hidden = o.getAttribute("data-first-out") !== r.value; });
      if (next) next.hidden = false;
    });
  });
  var resume = document.querySelector("[data-c2c-resume]"); if (resume && saved()) resume.hidden = false;

  // a week's three views as tabs (arrow keys move between them)
  var views = document.querySelector("[data-c2c-views]");
  if (views) {
    var nav = views.querySelector(".c2c-viewnav"), tabs = Array.prototype.slice.call(nav.querySelectorAll("[role=tab]")), panels = tabs.map(function (t) { return document.getElementById(t.getAttribute("aria-controls")); });
    var show = function (i, focus) { tabs.forEach(function (t, k) { var on = k === i; t.setAttribute("aria-selected", on ? "true" : "false"); t.tabIndex = on ? 0 : -1; panels[k].hidden = !on; }); if (focus) tabs[i].focus(); };
    tabs.forEach(function (t, i) {
      t.addEventListener("click", function () { show(i); try { history.replaceState(null, "", "#" + panels[i].id); } catch (e) {} });
      t.addEventListener("keydown", function (e) { var d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0; if (e.key === "Home") { e.preventDefault(); show(0, true); } else if (e.key === "End") { e.preventDefault(); show(tabs.length - 1, true); } else if (d) { e.preventDefault(); show((i + d + tabs.length) % tabs.length, true); } });
    });
    nav.hidden = false; views.classList.add("is-tabs");
    var at = panels.map(function (p) { return p.id; }).indexOf((location.hash || "").slice(1));
    show(at >= 0 ? at : 0);
    window.addEventListener("beforeprint", function () { panels.forEach(function (p) { p.hidden = false; }); });
    window.addEventListener("afterprint", function () { show(tabs.map(function (t) { return t.getAttribute("aria-selected"); }).indexOf("true")); });
  }
  Array.prototype.forEach.call(document.querySelectorAll("[data-c2c-print]"), function (b) { b.hidden = false; b.addEventListener("click", function () { window.print(); }); });
})();
