// Common Shade: the three Phase 5.8 tools and the "Who carries the heat risk?" filter, on the pages that hold them.
// The calculations are window.CS_UHR (uhr-core.js). Nothing is stored or sent: figures stay in the form on this page.
// Without JavaScript each section shows its worked example, worked out at build time.
(function () {
  "use strict";
  var U = window.CS_UHR;
  if (!U) return;
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  var val = function (f, n) { var el = f.elements[n]; return el ? el.value : ""; };
  var blankNull = function (v) { return v === "" ? null : v; };
  var p = function (t) { return "<p>" + t + "</p>"; };

  // clicks are delegated from the section, so "Back to the example" can rebuild the form without losing them
  function wire(sec, run, extra) {
    var form = sec.querySelector("form"), out = sec.querySelector("[data-out]");
    if (!form || !out) return;
    var initial = form.innerHTML;
    var go = function () { out.innerHTML = run(form); };
    form.addEventListener("submit", function (e) { e.preventDefault(); go(); });
    sec.addEventListener("click", function (e) {
      var b = e.target.closest ? e.target.closest("button") : null;
      if (!b || !sec.contains(b)) return;
      if (b.hasAttribute("data-run")) go();
      else if (b.hasAttribute("data-reset")) { form.innerHTML = initial; go(); }
      else if (b.hasAttribute("data-print")) {
        go(); sec.classList.add("uhr-printing"); document.body.classList.add("uhr-print");
        var done = function () { sec.classList.remove("uhr-printing"); document.body.classList.remove("uhr-print"); window.removeEventListener("afterprint", done); };
        window.addEventListener("afterprint", done); window.print(); setTimeout(done, 1000);
      } else if (extra) extra(b, form);
    });
  }

  // ---- shade ----
  function shadeRun(form) {
    var rows = form.querySelectorAll("[data-row]"), iv = [];
    for (var i = 0; i < rows.length; i++) {
      var q = function (n) { var el = rows[i].querySelector("[name=" + n + "]"); return el ? el.value : ""; };
      if (!q("start") && !q("end") && !q("total") && !q("shaded")) continue;
      iv.push({ start: q("start"), end: q("end"), total: blankNull(q("total")), shaded: blankNull(q("shaded")), kind: q("kind") });
    }
    if (!iv.length) return p("Enter at least one interval: a start, an end and the two counts.");
    var r = U.shade(iv, { window: { start: val(form, "wstart"), end: val(form, "wend") } });
    if (r.status === "invalid") return p("<strong>Not worked out.</strong> " + esc(r.invalid.map(function (x) { return "Interval " + x.interval + ": " + x.problems.join(", "); }).join("; ")) + ".");
    var h = "";
    Object.keys(r.byKind).forEach(function (k) {
      var b = r.byKind[k];
      h += p("<strong>" + esc(b.label) + ":</strong> " + (b.status === "ok" ? U.pct(b.coverage) + " of person-time in shade (" + b.numerator + " of " + b.denominator + " person-minutes)" : esc(b.reason)) + (b.minutesMissing ? "; " + b.minutesMissing + " minutes with a blank count left out, not counted as zero" : "") + ".");
    });
    if (Object.keys(r.byKind).length > 1) h += p("Kinds are shown apart and never added together.");
    if (r.observation) h += p("<strong>Observation coverage:</strong> " + r.observation.counted + " of " + r.observation.minutes + " minutes in the window were counted (" + U.pct(r.observation.share) + "). This is how much of the window was watched, not how much was shaded.");
    return h;
  }
  function shadeAdd(form) {
    var body = form.querySelector("[data-rows]"), last = body.querySelector("[data-row]:last-child");
    if (!last) return;
    var n = body.querySelectorAll("[data-row]").length + 1, row = last.cloneNode(true);
    Array.prototype.forEach.call(row.querySelectorAll("input"), function (el) { el.value = ""; el.setAttribute("aria-label", el.getAttribute("aria-label").replace(/Interval \d+/, "Interval " + n)); });
    var s = row.querySelector("select"); s.setAttribute("aria-label", "Interval " + n + ": kind");
    body.appendChild(row); row.querySelector("input").focus();
  }

  // ---- payout ----
  function payRun(form) {
    var series = [], bad = [];
    val(form, "series").split(/\n/).forEach(function (line, i) {
      var t = line.trim(); if (!t) return;
      var m = t.match(/^(\d{4}-\d{2}-\d{2})(?:[\s,;]+(\S+))?$/);
      if (!m) { bad.push(i + 1); return; }
      series.push({ date: m[1], value: m[2] === undefined ? null : m[2] });
    });
    if (bad.length) return p("<strong>Not worked out.</strong> Line " + bad.join(", ") + " is not a date (YYYY-MM-DD) followed by a value or nothing.");
    var r = U.trigger({ series: series, days: blankNull(val(form, "days")), threshold: blankNull(val(form, "threshold")), inclusive: val(form, "inclusive") === "1",
      lossDate: val(form, "lossDate").trim(), lossAmount: blankNull(val(form, "lossAmount")), payout: blankNull(val(form, "payout")), delayDays: blankNull(val(form, "delayDays")), needWithinDays: blankNull(val(form, "needWithinDays")) });
    if (r.status === "cannot") return p("<strong>Not worked out.</strong> Missing or unreadable: " + esc(r.missing.join("; ")) + ".");
    var head = { triggered: "Triggered", "no-trigger": "No trigger", indeterminate: "Indeterminate" }[r.status];
    var h = p("<strong>" + head + "</strong> under the rule " + esc(r.rule) + (r.firstDate ? ", first on " + esc(r.firstDate) : "") + ".");
    if (r.earliestUncertain) h += p("The earliest date is uncertain: with the missing days filled, the rule could have triggered as early as " + esc(r.earliestPossible) + ".");
    if (r.missingDays.length) h += p("Missing days: " + esc(r.missingDays.join(", ")) + ".");
    if (r.payDate) h += p("Payment date: " + esc(r.payDate) + (r.daysAfterLoss != null ? ", " + r.daysAfterLoss + " days after the loss" : "") + ".");
    if (r.gap != null) h += p("Loss not covered by the payout: " + esc(r.gap) + " (in the currency you entered).");
    r.cases.forEach(function (c) { h += p(esc(c.text)); });
    return h;
  }

  // ---- timeline ----
  function timeRun(form) {
    var steps = [], par = form.elements.parallel && form.elements.parallel.checked;
    Array.prototype.forEach.call(form.querySelectorAll("[data-step]"), function (fs) {
      var id = fs.getAttribute("data-step");
      steps.push({ id: id, label: fs.querySelector("legend").textContent, hours: blankNull(fs.querySelector("[name=hours]").value), who: fs.querySelector("[name=who]").value, group: par && (id === "release" || id === "deliver") ? "together" : id });
    });
    var r = U.timeline({ issue: val(form, "issue"), issueOffset: val(form, "issueOffset"), onset: val(form, "onset"), onsetOffset: val(form, "onsetOffset"), delay: blankNull(val(form, "delay")), verify: val(form, "verify"), steps: steps });
    var lead = { "in-time": "In time", late: "Late", impossible: "No time to act", unknown: "Margin unknown" }[r.status];
    var h = p("<strong>" + lead + ".</strong> Hours available: " + U.fmtH(r.available) + ". Hours needed: " + U.fmtH(r.needed) + (r.delay ? " plus a delay of " + U.fmtH(r.delay) : "") + ". Margin: " + U.fmtH(r.margin) + ".");
    var par_ = r.groups.filter(function (g) { return g.parallel; });
    if (par_.length) h += p("Run at the same time, counted once at the longest: " + esc(par_.map(function (g) { return g.steps.join(" and ") + " (" + U.fmtH(g.hours) + ")"; }).join("; ")) + ".");
    if (r.flags.length) h += "<ul>" + r.flags.map(function (f) { return "<li>" + esc(f.text) + "</li>"; }).join("") + "</ul>";
    return h;
  }

  // ---- the comparison filter ----
  function compare(sec) {
    var bar = sec.querySelector("[data-filter]"), table = sec.querySelector("#uhr-compare");
    if (!bar || !table) return;
    var rows = table.querySelectorAll("tbody tr"), count = bar.querySelector("[data-count]"), empty = sec.querySelector("[data-empty]");
    var q = bar.querySelector("[name=q]"), k = bar.querySelector("[name=kind]");
    bar.hidden = false;
    var apply = function () {
      var words = q.value.toLowerCase().split(/\s+/).filter(Boolean), kind = k.value, n = 0;
      Array.prototype.forEach.call(rows, function (tr) {
        var text = tr.textContent.toLowerCase(), ok = (!kind || tr.getAttribute("data-kind") === kind) && words.every(function (w) { return text.indexOf(w) >= 0; });
        tr.hidden = !ok; if (ok) n++;
      });
      count.textContent = n + " of " + rows.length + " rows shown";
      empty.hidden = n > 0;
    };
    q.addEventListener("input", apply); k.addEventListener("change", apply); apply();
  }

  Array.prototype.forEach.call(document.querySelectorAll("[data-uhr]"), function (sec) {
    var kind = sec.getAttribute("data-uhr");
    if (kind === "shade") {
      wire(sec, shadeRun, function (b, form) { if (b.hasAttribute("data-add")) shadeAdd(form); });
    } else if (kind === "pay") wire(sec, payRun);
    else if (kind === "time") wire(sec, timeRun);
    else if (kind === "compare") compare(sec);
  });
})();
