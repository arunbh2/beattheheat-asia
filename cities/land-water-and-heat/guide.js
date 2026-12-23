/* Where will the water and shade come from? (/cities/land-water-and-heat/). Rules: core.js (window.CS_LW).
   Without this script every question, step, map card and printed sheet still works. It adds three things: the note for
   a chosen city beside the maps, a link that opens its own question, and the field brief. What a reader types stays in
   the page; it is kept in this browser only after Save, and never goes into the address. */
(function () {
  "use strict";
  var C = window.CS_LW, root = document.getElementById("lw"); if (!C || !root) return;
  var KEY = "cs-land-water-v1", form = document.getElementById("lw-form"), sel = document.getElementById("lw-city"), say = document.getElementById("lw-status"), paper = document.getElementById("lw-paper");
  var each = function (q, f, r) { Array.prototype.forEach.call((r || root).querySelectorAll(q), f); };
  each(".lw-js", function (e) { e.hidden = false; }); form.hidden = false;

  // ---- open the question the address points at, or the one that holds the step it points at ----
  function land(focus) {
    var id = decodeURIComponent((location.hash || "").slice(1)), el = id && document.getElementById(id), d = el;
    if (!el || !root.contains(el)) return;
    while (d && d !== root) { if (d.tagName === "DETAILS") d.open = true; d = d.parentNode; }
    el.scrollIntoView();
    if (focus) { var t = el.tagName === "DETAILS" ? el.querySelector("summary") : el; if (t !== el || /^H\d$/.test(el.tagName)) { if (!/^SUMMARY$/.test(t.tagName)) t.setAttribute("tabindex", "-1"); t.focus({ preventScroll: true }); } }
  }
  window.addEventListener("hashchange", function () { land(true); });
  // a link to the address already shown does not fire hashchange
  root.addEventListener("click", function (e) { var a = e.target.closest && e.target.closest('a[href^="#"]'); if (a && a.getAttribute("href") === location.hash) { e.preventDefault(); land(true); } });

  // ---- the chosen place ----
  function place(id) {
    var src = id && root.querySelector('[data-place="' + id + '"]'), out = id === "outside", route = src ? src.getAttribute("data-route") : "";
    each("[data-journey]", function (j) {
      var here = j.querySelector("[data-here]"), maps = j.querySelector("[data-maps]"), india = j.querySelector("[data-india]"); if (!here) return;
      here.textContent = "";
      if (src) { here.innerHTML = src.innerHTML; }
      else if (out) here.textContent = "These maps cover India only, so none is shown. Go to step 3: it works anywhere.";
      else if (id === "india") here.textContent = "Look for the district in the map’s own list. If it is not there, go to step 3. Do not use a neighbour’s figures.";
      here.hidden = !id;
      // no map card where the place is outside India or was found not to be covered
      if (maps) maps.hidden = out || route === "field";
      if (india) india.hidden = !!id;
    });
  }
  sel.addEventListener("change", function () { place(sel.value); });
  var ids = Array.prototype.map.call(sel.options, function (o) { return o.value; }).filter(Boolean), from = C.cityFrom(location.search, ids);
  if (from) sel.value = from;
  place(sel.value); land(false);

  // ---- the brief ----
  var fields = {}; each("[data-q]", function (t) { fields[t.getAttribute("data-q")] = t; });
  var read = function () { var a = {}; Object.keys(fields).forEach(function (k) { a[k] = fields[k].value; }); return C.clean(a); };
  var btn = function (n) { return form.querySelector('[data-do="' + n + '"]'); };
  function stored() { try { var s = JSON.parse(localStorage.getItem(KEY) || "null"); return s && s.v === 1 && s.a && typeof s.a === "object" ? C.clean(s.a) : null; } catch (e) { return null; } }
  function buttons() { var s = !!stored(); btn("open").hidden = !s; btn("del").hidden = !s; }
  function draw() {
    var a = read(), h = document.createElement("h3"), dl = document.createElement("dl");
    h.textContent = "Field brief: land, water and heat"; paper.textContent = "";
    C.QUESTIONS.forEach(function (q, i) { var t = document.createElement("dt"), d = document.createElement("dd"); t.textContent = (i + 1) + ". " + q[1]; d.textContent = a[q[0]] || C.EMPTY; dl.appendChild(t); dl.appendChild(d); });
    paper.appendChild(h); paper.appendChild(dl); paper.hidden = false;
  }
  each("[data-unknown]", function (b) { b.addEventListener("click", function () {
    var line = b.getAttribute("data-unknown"), f = fields.supply, had = f.value.indexOf(line) >= 0;
    if (!had) f.value = (f.value.trim() ? f.value.trim() + "\n" : "") + line;
    b.parentNode.querySelector("[role=status]").textContent = had ? "Already in your brief, question 4." : "Added to your brief, question 4.";
  }); });
  function copyByHand(t) { var x = document.createElement("textarea"); x.value = t; x.readOnly = true; x.rows = 10; x.setAttribute("aria-label", "Your brief as text"); paper.textContent = ""; paper.appendChild(x); paper.hidden = false; x.focus(); x.select(); say.textContent = "Copying is blocked here. The text is selected below, ready to copy."; }
  var wiped = null;
  form.addEventListener("submit", function (e) { e.preventDefault(); });
  form.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest("[data-do]"), what = b && b.getAttribute("data-do"), t; if (!what) return;
    if (what === "show") { draw(); paper.focus(); say.textContent = C.filled(read()) + " of " + C.QUESTIONS.length + " questions filled in. A blank stays “" + C.EMPTY + "”."; }
    else if (what === "copy") { t = C.text(read()); if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(function () { say.textContent = "Copied."; }, function () { copyByHand(t); }); else copyByHand(t); }
    else if (what === "print") { draw(); window.print(); }
    else if (what === "save") { try { localStorage.setItem(KEY, JSON.stringify({ v: 1, a: read() })); say.textContent = "Saved in this browser only."; } catch (x) { say.textContent = "This browser does not allow saving. Copy or print your brief instead."; } buttons(); }
    else if (what === "open") { var s = stored(); if (s) { wiped = read(); Object.keys(fields).forEach(function (k) { fields[k].value = s[k]; }); say.textContent = "Saved brief opened."; undo(); } }
    else if (what === "del") { try { localStorage.removeItem(KEY); say.textContent = "Saved brief deleted. What is on the page stays until you close it."; } catch (x) { say.textContent = "This browser does not allow that."; } buttons(); fields.place.focus(); }
    else if (what === "clear") { wiped = read(); Object.keys(fields).forEach(function (k) { fields[k].value = ""; }); paper.hidden = true; say.textContent = "Form cleared."; undo(); }
  });
  // one step back after Clear or Open, so an edit is never lost to a slip
  function undo() { if (!wiped || !C.filled(wiped)) return; var b = document.createElement("button"), a = wiped; b.type = "button"; b.className = "lw-btn"; b.textContent = "Undo"; b.addEventListener("click", function () { Object.keys(fields).forEach(function (k) { fields[k].value = a[k]; }); say.textContent = "Your answers are back."; fields.place.focus(); }); say.appendChild(document.createTextNode(" ")); say.appendChild(b); }
  // printing from the browser's own menu prints the brief only when it is on show
  window.addEventListener("beforeprint", function () { if (!paper.hidden) document.body.classList.add("lw-printing"); });
  window.addEventListener("afterprint", function () { document.body.classList.remove("lw-printing"); });
  buttons();
})();
