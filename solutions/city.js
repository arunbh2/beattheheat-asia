/* Solutions library: a city's options, the shortlist and the comparison (Phase 3, December 2026).
   Loaded before the page's own filter script, which calls back through window.CS_SOL (filter, count, after, reveal).
   - ?city= and ?loop= scope the list to the records a city's documented cycles link to. Each card already names those
     links as "city:loop" tokens (data-cl), and the city names come with the page (#sol-cities), so the filter needs no
     fetch. The city-specific reasons ("Why this appears") come from /solutions/city-options.json, fetched only when a
     city is in view.
   - The shortlist holds up to three record ids, in the order chosen, in sessionStorage (cs-solution-shortlist-v1):
     ids, order and the city scope, nothing else. The comparison reads each card's own words from the page.
   - Addresses are built with URLSearchParams from validated ids only; other parameters (?eq=, ?eqs=) are kept. */
(function () {
  "use strict";
  var X = window.CS_SOL = window.CS_SOL || {};
  var DATA = {}; try { DATA = JSON.parse(document.getElementById("sol-cities").textContent); } catch (e) { DATA = {}; }
  var CITIES = DATA.cities || {}, KEY = "cs-solution-shortlist-v1", MAX = 3, ID = /^[A-Za-z0-9_-]{1,80}$/;
  var has = function (o, k) { return Object.prototype.hasOwnProperty.call(o, k); };
  var esc = function (t) { return String(t == null ? "" : t).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  var scope = { city: "", loop: "", badCity: "", badLoop: "" }, manifest = null, asked = false;

  function readScope() {
    var p = new URLSearchParams(location.search), c = p.get("city") || "", l = p.get("loop") || "";
    scope.city = ID.test(c) && has(CITIES, c) ? c : "";
    scope.badCity = c && !scope.city ? c.slice(0, 60) : "";
    scope.loop = scope.city && ID.test(l) && has(CITIES[scope.city].l, l) ? l : "";
    scope.badLoop = scope.city && l && !scope.loop ? l.slice(0, 60) : "";
    X.active = !!scope.city;
  }
  function tokens(card) { return (card.getAttribute("data-cl") || "").split(" "); }
  function inScope(card) {
    if (!scope.city) return true;
    var t = tokens(card), want = scope.city + ":" + scope.loop;
    for (var i = 0; i < t.length; i++) if (scope.loop ? t[i] === want : t[i].indexOf(scope.city + ":") === 0) return true;
    return false;
  }
  var cards = function () { return [].slice.call(document.querySelectorAll("details.sol")); };
  var scopeTotal = function () { return cards().filter(inScope).length; };
  function placeName() { var c = CITIES[scope.city]; return c ? c.n : ""; }
  function urlWith(set) {
    var p = new URLSearchParams(location.search);
    Object.keys(set).forEach(function (k) { if (set[k]) p.set(k, set[k]); else p.delete(k); });
    var s = p.toString(); return location.pathname + (s ? "?" + s : "");
  }

  X.filter = function (card) { return inScope(card); };
  X.count = function (shown) {
    if (!scope.city) return null;
    var n = scopeTotal(), what = scope.loop ? " linked to " + placeName() + ": " + CITIES[scope.city].l[scope.loop] : " linked to " + placeName();
    return "Showing " + shown + " of " + n + " option" + (n === 1 ? "" : "s") + what;
  };
  // count() may return null when no city is in view: the page then words its own count
  var baseCount = X.count; X.count = undefined;

  /* ---- the city context, near the title ---- */
  var ctx = document.createElement("section"); ctx.className = "sol-city"; ctx.id = "city-view"; ctx.setAttribute("aria-labelledby", "sol-city-h"); ctx.hidden = true;
  var lede = document.querySelector(".tool-lede"); if (lede) lede.parentNode.insertBefore(ctx, lede.nextSibling);
  var noneEl = document.getElementById("sol-none"), noneText = noneEl ? noneEl.innerHTML : "";
  function renderContext() {
    X.count = scope.city ? baseCount : undefined;
    var note = scope.badCity ? '<p class="cs-note cs-note--watch sol-city__msg" role="status"><span class="cs-note__label">City not found</span> No city called “' + esc(scope.badCity) + '” is linked to the library yet, so every solution is shown. <a href="/cities/#find">Find a city</a></p>' : "";
    if (!scope.city) { ctx.innerHTML = note; ctx.hidden = !note; ctx.removeAttribute("aria-labelledby"); return; }
    ctx.setAttribute("aria-labelledby", "sol-city-h");
    var c = CITIES[scope.city], loops = Object.keys(c.l), name = esc(c.n);
    var sel = loops.length > 1 ? '<label class="sol-city__pick"><span>Issue</span><select id="sol-loop"><option value="">Every issue documented for ' + name + '</option>' +
      loops.map(function (l) { return '<option value="' + l + '"' + (l === scope.loop ? " selected" : "") + ">" + esc(c.l[l]) + "</option>"; }).join("") + "</select></label>" : "";
    var bad = scope.badLoop ? '<p class="cs-note cs-note--watch sol-city__msg" role="status"><span class="cs-note__label">Issue not found</span> That issue is not documented for ' + name + ", so every option linked to " + name + " is shown.</p>" : "";
    ctx.innerHTML = '<p class="sol-city__place">' + name + ", " + esc(c.c) + ' · <a href="/cities/#find">Change city</a></p>' +
      '<h2 class="sol-city__h" id="sol-city-h">Options linked to ' + name + "</h2>" +
      '<p class="sol-city__lede">Each option here is linked to a vicious cycle the evidence documents for ' + name + ". These options relate to the issue described there. Local suitability still needs checking.</p>" +
      bad + sel + '<p class="sol-city__links"><a href="/cities/' + scope.city + '/#options">Back to the ' + name + ' dossier</a> · <a href="' + esc(urlWith({ city: "", loop: "" })) + '" data-sol-all>Browse all solutions</a></p>';
    ctx.hidden = false;
    var s = document.getElementById("sol-loop");
    if (s) s.addEventListener("change", function () { go({ city: scope.city, loop: s.value }); });
  }
  function go(set) {
    if (window.history && history.pushState) { history.pushState({ sol: 1 }, "", urlWith(set) + location.hash); readScope(); renderContext(); whyAll(); if (X.run) X.run(); }
    else location.href = urlWith(set);
  }
  ctx.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest("a[data-sol-all]");
    if (a && window.history && history.pushState) { e.preventDefault(); go({ city: "", loop: "" }); }
  });
  window.addEventListener("popstate", function () { readScope(); renderContext(); whyAll(); if (X.run) X.run(); });

  /* ---- zero state, and a deep-linked record outside the view ---- */
  X.after = function (shown) {
    if (noneEl) {
      if (scope.city && !shown) noneEl.innerHTML = "<b>No options match these filters.</b> " +
        '<button type="button" class="sol-linkbtn" data-sol-clear>Clear filters for ' + esc(placeName()) + '</button> · <a href="' + esc(urlWith({ city: "", loop: "" })) + '" data-sol-all>Browse all solutions</a>';
      else if (noneEl.innerHTML !== noneText) noneEl.innerHTML = noneText;
    }
    tray();
  };
  document.addEventListener("click", function (e) {
    var t = e.target.closest && e.target.closest("[data-sol-clear],#sol-none a[data-sol-all]");
    if (!t) return;
    if (t.hasAttribute("data-sol-clear")) { var r = document.getElementById("sol-reset"); if (r) r.click(); }
    else if (window.history && history.pushState) { e.preventDefault(); go({ city: "", loop: "" }); }
  });
  var hiddenNote = null;
  X.reveal = function (el) {
    if (hiddenNote) { hiddenNote.remove(); hiddenNote = null; }
    if (!el.hidden) return;
    var bar = document.querySelector(".sol-bar"); if (!bar) return;
    hiddenNote = document.createElement("p"); hiddenNote.className = "cs-note cs-note--watch sol-hiddennote"; hiddenNote.setAttribute("role", "status");
    var h = el.querySelector(".sol-h");
    hiddenNote.innerHTML = '<span class="cs-note__label">Outside this view</span> “' + esc(h ? h.textContent : el.id) + '” is hidden by the current filters. <button type="button" class="sol-linkbtn">Show this record</button>';
    bar.parentNode.insertBefore(hiddenNote, bar.nextSibling);
    hiddenNote.querySelector("button").addEventListener("click", function () {
      var r = document.getElementById("sol-reset"); if (r) r.click();
      if (el.hidden && scope.city) go({ city: "", loop: "" });
      if (hiddenNote) { hiddenNote.remove(); hiddenNote = null; }
      el.open = true; el.scrollIntoView({ block: "start" }); var s = el.querySelector("summary"); if (s) s.focus();
    });
  };

  /* ---- why this appears (city views only; generic library records carry none) ---- */
  function whyAll() {
    [].forEach.call(document.querySelectorAll(".sol-whyhere"), function (n) { n.remove(); });
    if (!scope.city) return;
    if (!manifest) { if (!asked) { asked = true; fetch("/solutions/city-options.json", { credentials: "same-origin" }).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }).then(function (m) { manifest = m; whyAll(); }).catch(function () { asked = false; }); } return; }
    var c = manifest.cities && manifest.cities[scope.city]; if (!c) return;
    cards().forEach(function (card) {
      if (!inScope(card)) return;
      var body = card.querySelector(".sol-body"); if (!body) return;
      var rs = manifest.reasons[card.id] || {}, sol = manifest.solutions[card.id] || {};
      var lines = c.loops.filter(function (l) { return (!scope.loop || l.id === scope.loop) && l.options.indexOf(card.id) >= 0; }).map(function (l) {
        return "<p><b>" + esc(l.name) + ".</b> " + esc(l.why) + (l.src && l.src.url ? ' <span class="sol-note">Source: <a href="' + esc(l.src.url) + '" rel="noopener">' + esc(l.src.label) + "</a></span>" : "") +
          (rs[l.id] ? '</p><p><span class="sol-note">How this option relates to it, in the library’s words:</span> ' + esc(rs[l.id]) : "") + "</p>";
      });
      if (!lines.length) return;
      var d = document.createElement("div"); d.className = "sol-f sol-whyhere"; d.setAttribute("data-f", "why-this-appears");
      d.innerHTML = "<h4>Why this appears</h4>" + lines.join("") + (sol.limit ? '<p><span class="sol-note">What could stop it:</span> ' + esc(sol.limit) + "</p>" : "") +
        '<p class="sol-note">These options relate to the issue described here. Local suitability still needs checking. <a href="/cities/' + scope.city + '/#options">Back to ' + esc(c.name) + "</a></p>";
      body.insertBefore(d, body.firstChild);
    });
  }

  /* ---- the shortlist ---- */
  var list = [];
  function load() {
    try { var o = JSON.parse(sessionStorage.getItem(KEY) || "{}"); list = (o.ids || []).filter(function (id) { return ID.test(id) && document.getElementById(id); }).slice(0, MAX); } catch (e) { list = []; }
  }
  function save() { try { sessionStorage.setItem(KEY, JSON.stringify({ ids: list, scope: { city: scope.city, loop: scope.loop } })); } catch (e) { /* the shortlist still works for this page */ } }
  var trayEl = document.createElement("section"); trayEl.className = "sol-tray"; trayEl.id = "shortlist"; trayEl.setAttribute("aria-label", "Shortlist");
  var none = document.getElementById("sol-none"); if (none) none.parentNode.insertBefore(trayEl, none.nextSibling);
  var cmpEl = document.createElement("section"); cmpEl.className = "sol-compare"; cmpEl.id = "compare"; cmpEl.setAttribute("aria-labelledby", "compare-h"); cmpEl.hidden = true; cmpEl.tabIndex = -1;
  trayEl.parentNode && trayEl.parentNode.insertBefore(cmpEl, trayEl.nextSibling);
  var live = document.createElement("p"); live.className = "visually-hidden"; live.setAttribute("role", "status"); trayEl.parentNode && trayEl.parentNode.insertBefore(live, trayEl);
  var title = function (id) { var el = document.getElementById(id), h = el && el.querySelector(".sol-h"); return h ? h.textContent : id; };
  function say(t) { live.textContent = ""; setTimeout(function () { live.textContent = t; }, 30); }
  function planUrl() {
    var p = new URLSearchParams(), lib = list.filter(function (id) { return !(scope.city && inScope(document.getElementById(id))); });
    if (scope.city) p.set("city", scope.city); if (scope.loop) p.set("loop", scope.loop);
    p.set("ids", list.join(",")); if (lib.length) p.set("library", lib.join(","));
    return "/plan/#review-solutions?" + p.toString().replace(/%2C/g, ",");
  }
  function tray() {
    var n = list.length, out = list.filter(function (id) { var el = document.getElementById(id); return el && el.hidden; }).length;
    trayEl.classList.toggle("is-on", n > 0);
    if (!n) { trayEl.innerHTML = '<p class="sol-tray__hint">Choose up to three options to compare. Use “Shortlist” under any option.</p>'; return; }
    var items = list.map(function (id) { return '<li><a href="#' + id + '" data-open>' + esc(title(id)) + '</a> <button type="button" class="sol-linkbtn" data-sol-remove="' + id + '">Remove<span class="visually-hidden"> ' + esc(title(id)) + "</span></button></li>"; }).join("");
    trayEl.innerHTML = '<p class="sol-tray__h"><b>Shortlist</b> <span>' + n + " of " + MAX + "</span>" + (out ? ' <span class="sol-tray__out">' + out + " outside the current view</span>" : "") + '</p><ul class="sol-tray__list">' + items + "</ul>" +
      '<p class="sol-tray__go">' + (n > 1 ? '<a class="sol-btn sol-btn--go" href="#compare">Compare ' + n + " options</a> " : "") +
      '<a class="sol-btn" href="' + esc(planUrl()) + '">Review in plan</a> <button type="button" class="sol-btn" data-sol-print>Print shortlist</button></p>';
  }
  function pick(id, btn) {
    var i = list.indexOf(id);
    if (i >= 0) { list.splice(i, 1); say("Removed. " + list.length + " of " + MAX + " shortlisted."); }
    else if (list.length >= MAX) { say("You can compare three options at a time. Remove one to add another."); return; }
    else { list.push(id); say("Shortlisted. " + list.length + " of " + MAX + "."); }
    save(); sync(); tray(); if (!cmpEl.hidden) compare();
    if (btn) btn.focus();
  }
  function sync() {
    [].forEach.call(document.querySelectorAll(".sol-pick button"), function (b) {
      var on = list.indexOf(b.getAttribute("data-id")) >= 0;
      b.setAttribute("aria-pressed", String(on)); b.firstChild.textContent = on ? "Shortlisted" : "Shortlist";
    });
  }
  cards().forEach(function (card) {
    var p = document.createElement("p"); p.className = "sol-pick"; p.hidden = card.hidden;
    var h = card.querySelector(".sol-h");
    p.innerHTML = '<button type="button" class="sol-btn sol-btn--pick" aria-pressed="false" data-id="' + card.id + '">Shortlist<span class="visually-hidden">: ' + esc(h ? h.textContent : card.id) + "</span></button>";
    card.parentNode.insertBefore(p, card.nextSibling);
  });
  document.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest(".sol-pick button,[data-sol-remove],[data-sol-print]");
    if (!b) return;
    if (b.hasAttribute("data-sol-print")) { printShort(); return; }
    var id = b.getAttribute("data-id") || b.getAttribute("data-sol-remove");
    if (id && ID.test(id)) pick(id, b.hasAttribute("data-sol-remove") ? null : b);
    if (b.hasAttribute("data-sol-remove")) { var nx = trayEl.querySelector("button,a"); if (nx) nx.focus(); }
  });

  /* ---- the comparison: eight criteria in the brief's order, each in the card's own words ---- */
  function field(card, f) { var el = card.querySelector('.sol-f[data-f="' + f + '"]'); if (!el) return ""; var c = el.cloneNode(true); var h = c.querySelector("h4"); if (h) h.remove(); [].forEach.call(c.querySelectorAll(".sol-usd,.sol-whyhere"), function (n) { n.remove(); }); return c.innerHTML.trim(); }
  function clamp(html) { var d = document.createElement("div"); d.innerHTML = html.replace(/<\/(p|li)>/g, "</$1> "); var t = d.textContent.replace(/\s+/g, " ").trim(); if (t.length <= 420) return html; var cut = t.slice(0, 400).replace(/\s+\S*$/, ""); return "<p>" + esc(cut) + "… <span class=\"sol-note\">More in the full record.</span></p>"; }
  function useRow(card, label) { var dts = card.querySelectorAll(".sol-usedl dt"); for (var i = 0; i < dts.length; i++) if (dts[i].textContent === label) { var c = dts[i].nextElementSibling.cloneNode(true); [].forEach.call(c.querySelectorAll(".sol-note"), function (n) { if (/^More under/.test(n.textContent)) n.remove(); }); return c.innerHTML; } return ""; }
  var GAP = '<p class="sol-na">Not documented in the sources read.</p>';
  var CRIT = [
    ["What it changes", function (c) { return clamp(field(c, "how-it-works")) || GAP; }],
    ["Why it is here", function (c) {
      if (scope.city && inScope(c) && manifest) { var cc = manifest.cities[scope.city]; var ls = cc.loops.filter(function (l) { return (!scope.loop || l.id === scope.loop) && l.options.indexOf(c.id) >= 0; });
        if (ls.length) return ls.map(function (l) { return "<p><b>" + esc(l.name) + ".</b> " + esc(l.why) + "</p>"; }).join("") + '<p class="sol-note">Linked to ' + esc(cc.name) + "’s documented issue. Local suitability still needs checking.</p>"; }
      return '<p class="sol-note">From the solutions library. Not linked to a city issue in this view.</p>'; }],
    ["Evidence", function (c) { var t = c.querySelector("summary .ev-tag"); return (t ? "<p><b>" + esc(t.textContent) + ".</b> " + esc(t.getAttribute("title") || "") + "</p>" : "") + (clamp(field(c, "evidence")) || GAP); }],
    ["Who may be missed, access and affordability", function (c) { return clamp(field(c, "fairness-and-risks")) + (useRow(c, "Access requirements") ? '<p class="sol-note">Access:</p>' + useRow(c, "Access requirements") : "") || GAP; }],
    ["Conditions, and what interrupts it", function (c) { return (clamp(field(c, "what-makes-it-work")) + clamp(field(c, "what-could-stop-it"))) || GAP; }],
    ["Who acts, who pays, upkeep", function (c) { return (field(c, "who-acts") + clamp(field(c, "who-pays")) + clamp(field(c, "upkeep"))) || GAP; }],
    ["Costs, in the record’s own currency", function (c) { return field(c, "rough-cost") || GAP; }],
    ["Full record", function (c) { return '<p><a href="#' + c.id + '" data-open>Open the full record<span class="visually-hidden">: ' + esc(title(c.id)) + "</span></a></p>"; }]
  ];
  function compare() {
    var cs = list.map(function (id) { return document.getElementById(id); }).filter(Boolean);
    if (cs.length < 2) { cmpEl.hidden = true; return; }
    var head = cs.map(function (c) { return '<th scope="col">' + esc(title(c.id)) + "</th>"; }).join("");
    var rows = CRIT.map(function (k) { return '<tr><th scope="row">' + k[0] + "</th>" + cs.map(function (c) { return "<td>" + k[1](c) + "</td>"; }).join("") + "</tr>"; }).join("");
    var phone = CRIT.map(function (k) { return '<div class="sol-cmp__crit"><h3>' + k[0] + "</h3><ul>" + cs.map(function (c) { return "<li><b>" + esc(title(c.id)) + "</b>" + k[1](c) + "</li>"; }).join("") + "</ul></div>"; }).join("");
    cmpEl.innerHTML = '<h2 id="compare-h" class="sol-gh">Compare ' + cs.length + ' options</h2><p class="sol-gp">Side by side in each record’s own words. Not a ranking: the order is the order you chose. Costs stay in the currency the source used and are never converted or added up.</p>' +
      '<div class="sol-cmp__wide" role="region" aria-label="Comparison table" tabindex="0"><table class="sol-cmp"><thead><tr><td></td>' + head + "</tr></thead><tbody>" + rows + "</tbody></table></div>" +
      '<div class="sol-cmp__narrow">' + phone + "</div>" +
      '<p class="sol-tray__go"><a class="sol-btn" href="' + esc(planUrl()) + '">Review in plan</a> <a class="sol-btn" href="/plan/investment/compare/?solutions=' + cs.map(function (c) { return encodeURIComponent(c.id); }).join(",") + '">Compare as investment options</a> <button type="button" class="sol-btn" data-sol-print>Print shortlist</button> <a class="sol-btn" href="#shortlist">Back to the list</a></p>';
    cmpEl.hidden = false;
  }
  function onHash() { if (location.hash === "#compare") { if (scope.city && !manifest) whyAll(); compare(); if (!cmpEl.hidden) { cmpEl.scrollIntoView({ block: "start" }); cmpEl.focus({ preventScroll: true }); } } else cmpEl.hidden = true; }
  window.addEventListener("hashchange", onHash);
  function printShort() {
    if (list.length >= 2) compare();
    else { cmpEl.innerHTML = '<h2 id="compare-h" class="sol-gh">Shortlist</h2>' + list.map(function (id) { var c = document.getElementById(id); return '<h3>' + esc(title(id)) + "</h3>" + CRIT.slice(0, 7).map(function (k) { return "<h4>" + k[0] + "</h4>" + k[1](c); }).join(""); }).join(""); cmpEl.hidden = false; }
    var root = document.documentElement; root.classList.add("sol-printing");
    var done = function () { root.classList.remove("sol-printing"); if (location.hash !== "#compare") cmpEl.hidden = true; window.removeEventListener("afterprint", done); };
    window.addEventListener("afterprint", done); window.print();
  }

  readScope(); renderContext();
  document.addEventListener("DOMContentLoaded", function () { load(); sync(); tray(); whyAll(); onHash(); });
})();
