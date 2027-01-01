/* Solutions library at scale (Phase 5.25). One script for the landing page (/solutions/) and each record's page
   (/solutions/<id>/); the rules it shares with the builder and the checks are in solutions/library-core.js.
   Landing page:
   - Without JavaScript the first page of summaries, the directory (/solutions/all/) and the A to Z list show every
     record. With it, /solutions/index.json loads on the first search, filter or address that needs it, never before.
   - Filters and the page number are read from the address (?q=, ?city=, ?loop=, ?eq=, ?eqs=), so a view can be shared.
     Results come PER at a time with numbered pages; nothing scrolls in by itself.
   - An old link to a card (/solutions/#id, /solutions/#id-use, with or without ?city=) lands on the A to Z item that
     carries that id, and the script moves the reader to the record's own page, keeping ?city= and ?loop=.
   - ?city= and ?loop= scope the list to records a city's documented cycles link to (each index entry names those
     links as "city:loop" tokens); the reasons ("Why this appears") come from /solutions/city-options.json, fetched
     only when a city is in view. The equity passages come from /solutions/equity.json only when that filter is used.
   - The shortlist holds up to three record ids in sessionStorage (cs-solution-shortlist-v1): ids, order and the city
     scope, nothing else. The comparison fetches the (at most three) record pages and reads each card's own words.
   Record page: a Shortlist button, "Why this appears" when ?city= names a city the record is linked to. */
(function () {
  "use strict";
  var C = window.CS_SOLCORE; if (!C) return;
  var DATA = {}; try { DATA = JSON.parse(document.getElementById("sol-cities").textContent); } catch (e) { DATA = {}; }
  var CITIES = DATA.cities || {}, KEY = "cs-solution-shortlist-v1", MAX = 3, ID = /^[A-Za-z0-9_-]{1,80}$/;
  var has = function (o, k) { return Object.prototype.hasOwnProperty.call(o, k); };
  var esc = function (t) { return String(t == null ? "" : t).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  var $ = function (id) { return document.getElementById(id); };
  var REC = /^\/solutions\/([A-Za-z0-9_-]+)\/$/.exec(location.pathname), recId = REC && REC[1] !== "all" ? REC[1] : "";
  var landing = location.pathname === "/solutions/";
  var scope = { city: "", loop: "", badCity: "", badLoop: "" };
  function readScope() {
    var p = new URLSearchParams(location.search), c = p.get("city") || "", l = p.get("loop") || "";
    scope.city = ID.test(c) && has(CITIES, c) ? c : "";
    scope.badCity = c && !scope.city ? c.slice(0, 60) : "";
    scope.loop = scope.city && ID.test(l) && has(CITIES[scope.city].l, l) ? l : "";
    scope.badLoop = scope.city && l && !scope.loop ? l.slice(0, 60) : "";
  }
  readScope();
  var placeName = function () { var c = CITIES[scope.city]; return c ? c.n : ""; };
  function urlWith(set, path) {
    var p = new URLSearchParams(location.search);
    Object.keys(set).forEach(function (k) { if (set[k]) p.set(k, set[k]); else p.delete(k); });
    var s = p.toString(); return (path || location.pathname) + (s ? "?" + s : "");
  }

  /* ---- old card links: /solutions/#id → the record's page ---- */
  if (landing && location.hash.length > 1) {
    var h; try { h = decodeURIComponent(location.hash.slice(1)); } catch (e) { h = ""; }
    var base = h.replace(/-use$/, ""), az = ID.test(base) && $(base);
    if (az && az.parentNode && az.parentNode.classList.contains("sol-az")) {
      var q = new URLSearchParams(); if (scope.city) q.set("city", scope.city); if (scope.loop) q.set("loop", scope.loop);
      location.replace("/solutions/" + base + "/" + (q.toString() ? "?" + q : "") + (h !== base ? "#" + h : ""));
      return;
    }
  }

  /* ---- city-options manifest (reasons), loaded once when a city is in view ---- */
  var manifest = null, mAsked = null;
  function loadManifest() {
    if (!mAsked) mAsked = fetch("/solutions/city-options.json", { credentials: "same-origin" }).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }).then(function (m) { manifest = m; return m; }).catch(function () { mAsked = null; return null; });
    return mAsked;
  }
  function whyHtml(id) {
    if (!scope.city || !manifest) return "";
    var c = manifest.cities && manifest.cities[scope.city]; if (!c) return "";
    var rs = manifest.reasons[id] || {}, sol = manifest.solutions[id] || {};
    var lines = c.loops.filter(function (l) { return (!scope.loop || l.id === scope.loop) && l.options.indexOf(id) >= 0; }).map(function (l) {
      return "<p><b>" + esc(l.name) + ".</b> " + esc(l.why) + (l.src && l.src.url ? ' <span class="sol-note">Source: <a href="' + esc(l.src.url) + '" rel="noopener">' + esc(l.src.label) + "</a></span>" : "") +
        (rs[l.id] ? '</p><p><span class="sol-note">How this option relates to it, in the library’s words:</span> ' + esc(rs[l.id]) : "") + "</p>";
    });
    if (!lines.length) return "";
    return '<div class="sol-f sol-whyhere" data-f="why-this-appears"><h4>Why this appears</h4>' + lines.join("") + (sol.limit ? '<p><span class="sol-note">What could stop it:</span> ' + esc(sol.limit) + "</p>" : "") +
      '<p class="sol-note">These options relate to the issue described here. Local suitability still needs checking. <a href="/cities/' + scope.city + '/#options">Back to ' + esc(c.name) + "</a></p></div>";
  }

  /* ---- the shortlist (both kinds of page) ---- */
  var list = [];
  function load() { try { var o = JSON.parse(sessionStorage.getItem(KEY) || "{}"); list = (o.ids || []).filter(function (id) { return ID.test(id); }).slice(0, MAX); } catch (e) { list = []; } }
  function save() { try { sessionStorage.setItem(KEY, JSON.stringify({ ids: list, scope: { city: scope.city, loop: scope.loop } })); } catch (e) { /* the shortlist still works on this page */ } }
  load();
  var names = {}, byId = {};
  var title = function (id) { return names[id] || id.replace(/_/g, " "); };
  var live = document.createElement("p"); live.className = "visually-hidden"; live.setAttribute("role", "status");
  function say(t) { live.textContent = ""; setTimeout(function () { live.textContent = t; }, 30); }
  function pickBtn(id, name) { names[id] = name; var on = list.indexOf(id) >= 0; return '<p class="sol-pick"><button type="button" class="sol-btn sol-btn--pick" aria-pressed="' + on + '" data-id="' + esc(id) + '">' + (on ? "Shortlisted" : "Shortlist") + '<span class="visually-hidden">: ' + esc(name) + "</span></button></p>"; }
  function sync() { [].forEach.call(document.querySelectorAll(".sol-pick button"), function (b) { var on = list.indexOf(b.getAttribute("data-id")) >= 0; b.setAttribute("aria-pressed", String(on)); b.firstChild.textContent = on ? "Shortlisted" : "Shortlist"; }); }
  var trayEl = null, cmpEl = null;
  function planUrl() {
    var p = new URLSearchParams(), lib = list.filter(function (id) { var e = byId[id]; return !(scope.city && e && C.match(e, [], [], { city: scope.city, loop: scope.loop })); });
    if (scope.city) p.set("city", scope.city); if (scope.loop) p.set("loop", scope.loop);
    p.set("ids", list.join(",")); if (lib.length) p.set("library", lib.join(","));
    return "/plan/#review-solutions?" + p.toString().replace(/%2C/g, ",");
  }
  function tray() {
    if (!trayEl) return;
    var n = list.length;
    trayEl.classList.toggle("is-on", n > 0);
    if (!n) { trayEl.innerHTML = '<p class="sol-tray__hint">Choose up to three options to compare. Use “Shortlist” under any option.</p>'; return; }
    var items = list.map(function (id) { return '<li><a href="/solutions/' + id + '/">' + esc(title(id)) + '</a> <button type="button" class="sol-linkbtn" data-sol-remove="' + id + '">Remove<span class="visually-hidden"> ' + esc(title(id)) + "</span></button></li>"; }).join("");
    trayEl.innerHTML = '<p class="sol-tray__h"><b>Shortlist</b> <span>' + n + " of " + MAX + '</span></p><ul class="sol-tray__list">' + items + "</ul>" +
      '<p class="sol-tray__go">' + (n > 1 ? '<a class="sol-btn sol-btn--go" href="' + (landing ? "" : "/solutions/") + '#compare">Compare ' + n + " options</a> " : "") +
      '<a class="sol-btn" href="' + esc(planUrl()) + '">Review in plan</a>' + (landing ? ' <button type="button" class="sol-btn" data-sol-print>Print shortlist</button>' : "") + "</p>";
  }
  function pick(id, btn) {
    var i = list.indexOf(id);
    if (i >= 0) { list.splice(i, 1); say("Removed. " + list.length + " of " + MAX + " shortlisted."); }
    else if (list.length >= MAX) { say("You can compare three options at a time. Remove one to add another."); return; }
    else { list.push(id); say("Shortlisted. " + list.length + " of " + MAX + "."); }
    save(); sync(); tray(); if (cmpEl && !cmpEl.hidden) compare();
    if (btn) btn.focus();
  }
  document.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest(".sol-pick button,[data-sol-remove],[data-sol-print]");
    if (!b) return;
    if (b.hasAttribute("data-sol-print")) { printShort(); return; }
    var id = b.getAttribute("data-id") || b.getAttribute("data-sol-remove");
    if (id && ID.test(id)) pick(id, b.hasAttribute("data-sol-remove") ? null : b);
    if (b.hasAttribute("data-sol-remove") && trayEl) { var nx = trayEl.querySelector("button,a"); if (nx) nx.focus(); }
  });

  /* ---- record page ---- */
  if (recId) {
    var card = $(recId); if (!card) return;
    var hn = card.querySelector(".sol-h"); names[recId] = hn ? hn.textContent : recId;
    card.insertAdjacentHTML("afterend", pickBtn(recId, names[recId]));
    trayEl = document.createElement("section"); trayEl.className = "sol-tray"; trayEl.id = "shortlist"; trayEl.setAttribute("aria-label", "Shortlist");
    card.parentNode.insertBefore(trayEl, card.nextSibling.nextSibling); trayEl.parentNode.insertBefore(live, trayEl);
    // names for the other shortlisted records come from the index, which is small and cached
    if (list.length) fetch("/solutions/index.json", { credentials: "same-origin" }).then(function (r) { return r.ok ? r.json() : null; }).then(function (j) { if (j) j.items.forEach(function (e) { if (list.indexOf(e.id) >= 0) names[e.id] = e.n; }); tray(); }).catch(function () {});
    tray();
    if (scope.city) loadManifest().then(function () { var w = whyHtml(recId), body = card.querySelector(".sol-body"); if (w && body) body.insertAdjacentHTML("afterbegin", w); });
    if (location.hash.length > 1) { var t = $(location.hash.slice(1)); if (t && t.tagName === "DETAILS") { t.open = true; t.scrollIntoView({ block: "start" }); } }
    return;
  }
  if (!landing) return;

  /* ---- landing page ---- */
  var q = $("sol-q"), set = $("sol-set"), clim = $("sol-clim"), ev = $("sol-ev"), eq = $("sol-eq"), eqs = $("sol-eqs");
  var types = [].slice.call(document.querySelectorAll(".sol-types button")), type = "", count = $("sol-count"), none = $("sol-none");
  var listEl = $("sol-list"), pagerEl = $("sol-pager"), rangeEl = $("sol-range"), total = +(count.textContent.match(/\d+/) || [0])[0];
  var idx = null, toks = [], page = 1, eqp = null, eqAsked = null, shown = [];
  var P = new URLSearchParams(location.search);
  if (P.get("eq") && [].some.call(eq.options, function (o) { return o.value === P.get("eq"); })) eq.value = P.get("eq");
  if (["inc", "any", "na"].indexOf(P.get("eqs")) >= 0) eqs.value = P.get("eqs");
  if (P.get("q")) q.value = P.get("q").slice(0, 120);
  var pg = parseInt(P.get("page"), 10); if (pg > 1 && pg < 1000) page = pg;

  var ctx = document.createElement("section"); ctx.className = "sol-city"; ctx.id = "city-view"; ctx.hidden = true;
  var lede = document.querySelector(".tool-lede"); if (lede) lede.parentNode.insertBefore(ctx, lede.nextSibling);
  trayEl = document.createElement("section"); trayEl.className = "sol-tray"; trayEl.id = "shortlist"; trayEl.setAttribute("aria-label", "Shortlist");
  none.parentNode.insertBefore(trayEl, none.nextSibling); trayEl.parentNode.insertBefore(live, trayEl);
  cmpEl = document.createElement("section"); cmpEl.className = "sol-compare"; cmpEl.id = "compare"; cmpEl.setAttribute("aria-labelledby", "compare-h"); cmpEl.hidden = true; cmpEl.tabIndex = -1;
  trayEl.parentNode.insertBefore(cmpEl, trayEl.nextSibling);
  var noneText = none.innerHTML;

  function renderContext() {
    var note = scope.badCity ? '<p class="cs-note cs-note--watch sol-city__msg" role="status"><span class="cs-note__label">City not found</span> No city called “' + esc(scope.badCity) + '” is linked to the library yet, so every solution is shown. <a href="/cities/#find">Find a city</a></p>' : "";
    if (!scope.city) { ctx.innerHTML = note; ctx.hidden = !note; ctx.removeAttribute("aria-labelledby"); return; }
    ctx.setAttribute("aria-labelledby", "sol-city-h");
    var c = CITIES[scope.city], loops = Object.keys(c.l), name = esc(c.n);
    var sel = loops.length > 1 ? '<label class="sol-city__pick"><span>Issue</span><select id="sol-loop"><option value="">Every issue documented for ' + name + "</option>" +
      loops.map(function (l) { return '<option value="' + l + '"' + (l === scope.loop ? " selected" : "") + ">" + esc(c.l[l]) + "</option>"; }).join("") + "</select></label>" : "";
    var bad = scope.badLoop ? '<p class="cs-note cs-note--watch sol-city__msg" role="status"><span class="cs-note__label">Issue not found</span> That issue is not documented for ' + name + ", so every option linked to " + name + " is shown.</p>" : "";
    ctx.innerHTML = '<p class="sol-city__place">' + name + ", " + esc(c.c) + ' · <a href="/cities/#find">Change city</a></p>' +
      '<h2 class="sol-city__h" id="sol-city-h">Options linked to ' + name + "</h2>" +
      '<p class="sol-city__lede">Each option here is linked to a vicious cycle the evidence documents for ' + name + ". These options relate to the issue described there. Local suitability still needs checking.</p>" +
      bad + sel + '<p class="sol-city__links"><a href="/cities/' + scope.city + '/#options">Back to the ' + name + ' dossier</a> · <a href="' + esc(urlWith({ city: "", loop: "" })) + '" data-sol-all>Browse all solutions</a></p>';
    ctx.hidden = false;
    var s = $("sol-loop"); if (s) s.addEventListener("change", function () { go({ city: scope.city, loop: s.value }); });
  }
  function go(set) {
    page = 1;
    if (window.history && history.pushState) { history.pushState({ sol: 1 }, "", urlWith(set)); readScope(); renderContext(); run(); }
    else location.href = urlWith(set);
  }
  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest("a[data-sol-all]"); if (a && window.history && history.pushState) { e.preventDefault(); go({ city: "", loop: "" }); return; }
    var c = e.target.closest && e.target.closest("[data-sol-clear]"); if (c) { reset(); return; }
    var s = e.target.closest && e.target.closest(".sol-short a[data-q]"); if (s) { e.preventDefault(); q.value = s.getAttribute("data-q"); page = 1; run(); keep(); q.focus(); return; }
    var p = e.target.closest && e.target.closest("#sol-pager a[data-page]"); if (p) { e.preventDefault(); page = +p.getAttribute("data-page"); draw(); keep(); var h = $("results-h"); if (h) { h.scrollIntoView({ block: "start" }); h.setAttribute("tabindex", "-1"); h.focus({ preventScroll: true }); } }
  });
  window.addEventListener("popstate", function () { readScope(); renderContext(); run(); });

  function ensure() {
    if (idx) return Promise.resolve(idx);
    count.textContent = "Loading the library…";
    return fetch("/solutions/index.json", { credentials: "same-origin" }).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }).then(function (j) {
      idx = j; toks = j.items.map(function (e) { byId[e.id] = e; names[e.id] = e.n; return C.words(e.q || ""); }); total = j.total; return idx;
    }).catch(function () { count.textContent = "The search could not load. Every solution is still listed below, A to Z, and page by page."; idx = null; throw new Error("index"); });
  }
  function loadEq() {
    if (!eqAsked) eqAsked = fetch("/solutions/equity.json", { credentials: "same-origin" }).then(function (r) { return r.ok ? r.json() : {}; }).then(function (j) { eqp = j; return j; }).catch(function () { eqp = {}; return eqp; });
    return eqAsked;
  }
  // the short answers (#start): a chosen setting keeps the sets that belong to it and opens the first; no setting shows them all, closed
  function starts() {
    var all = [].slice.call(document.querySelectorAll(".sst__set")), v = set.value, hit = all.filter(function (d) { return d.getAttribute("data-set") === v; });
    all.forEach(function (d) { d.hidden = !!(hit.length && hit.indexOf(d) < 0); });
    if (hit.length && hit[0].tagName === "DETAILS" && !hit.some(function (d) { return d.open; })) hit[0].open = true;
  }
  function filters() { return { type: type, set: set.value, clim: clim.value, ev: ev.value, eq: eq.value, eqs: eqs.value, city: scope.city, loop: scope.loop }; }
  var tick = 0;
  function run() {
    var my = ++tick;
    ensure().then(function () { return eq.value ? loadEq() : null; }).then(function () { return scope.city ? loadManifest() : null; }).then(function () {
      if (my !== tick) return;
      shown = C.filter(idx.items, function (i) { return toks[i]; }, filters(), q.value);
      var n = shown.length, scopeN = scope.city ? C.filter(idx.items, function (i) { return toks[i]; }, { city: scope.city, loop: scope.loop }, "").length : total;
      if (page > C.pages(n)) page = 1;
      count.textContent = scope.city ? "Showing " + n + " of " + scopeN + " option" + (scopeN === 1 ? "" : "s") + " linked to " + placeName() + (scope.loop ? ": " + CITIES[scope.city].l[scope.loop] : "")
        : n === total ? total + " solutions" : n + " of " + total + " solutions";
      none.hidden = n > 0;
      none.innerHTML = scope.city && !n ? "<b>No options match these filters.</b> " + '<button type="button" class="sol-linkbtn" data-sol-clear>Clear filters for ' + esc(placeName()) + '</button> · <a href="' + esc(urlWith({ city: "", loop: "" })) + '" data-sol-all>Browse all solutions</a>' : noneText;
      draw(); tray();
    }).catch(function () { /* the static list stays */ });
  }
  function item(e) {
    var why = "";
    if (eq.value && eqp) { var t = eqp[e.id] && eqp[e.id][eq.value]; why = '<p class="sol-why">' + (t ? "Why it is listed: " + esc(t) : "Not assessed: this record does not mention it.") + "</p>"; }
    var lab = (idx.labels || {})[e.t] || e.t, cl = (e.clim || "").split(" ").filter(Boolean);
    var climL = cl.length === 2 ? "Dry and humid heat" : cl[0] === "hot-humid" ? "Humid heat" : cl[0] === "hot-dry" ? "Dry heat" : "";
    var evL = { evaluated: "Evaluated", measured: "Measured", guidance: "Guidance", reported: "Reported", test: "Being tested", concept: "Concept" }[e.best] || "";
    return '<li class="sol-s" data-id="' + esc(e.id) + '"><h3 class="sol-s__h"><a href="/solutions/' + esc(e.id) + "/" + (scope.city ? "?city=" + scope.city + (scope.loop ? "&loop=" + scope.loop : "") : "") + '">' + esc(e.n) + "</a></h3>" +
      '<p class="sol-tags"><span class="sol-type sol-type--' + esc(e.t) + '">' + esc(lab) + "</span>" + (climL ? '<span class="sol-clim">' + climL + "</span>" : "") + (evL ? '<span class="ev-tag ev-tag--' + esc(e.best) + '">' + evL + "</span>" : "") + "</p>" +
      '<p class="sol-s__p">' + esc(e.s || "") + "</p>" + why + whyHtml(e.id) + pickBtn(e.id, e.n) + "</li>";
  }
  function draw() {
    var n = shown.length, pages = C.pages(n), from = (page - 1) * C.PER, part = shown.slice(from, from + C.PER);
    listEl.setAttribute("start", String(from + 1));
    listEl.innerHTML = part.map(item).join("");
    rangeEl.textContent = n ? (from + 1) + " to " + (from + part.length) + " of " + n : "none";
    var nums = [], i; for (i = 1; i <= pages; i++) nums.push(i === page ? '<li><span aria-current="page">' + i + "</span></li>" : '<li><a href="?page=' + i + '" data-page="' + i + '">' + i + "</a></li>");
    pagerEl.hidden = pages < 2;
    pagerEl.innerHTML = "<p>Page " + page + " of " + pages + "</p><ul>" + (page > 1 ? '<li><a href="?page=' + (page - 1) + '" data-page="' + (page - 1) + '" rel="prev">Previous page</a></li>' : "") + nums.join("") + (page < pages ? '<li><a href="?page=' + (page + 1) + '" data-page="' + (page + 1) + '" rel="next">Next page</a></li>' : "") + "</ul>";
  }
  // the address carries the query, the equity choice and the page; city and loop stay as they are
  function keep() {
    if (!window.history || !history.replaceState) return;
    var p = new URLSearchParams(location.search);
    if (q.value.trim()) p.set("q", q.value.trim()); else p.delete("q");
    if (eq.value) { p.set("eq", eq.value); if (eqs.value !== "inc") p.set("eqs", eqs.value); else p.delete("eqs"); } else { p.delete("eq"); p.delete("eqs"); }
    if (page > 1) p.set("page", page); else p.delete("page");
    var s = p.toString(); history.replaceState(history.state, "", location.pathname + (s ? "?" + s : "") + location.hash);
  }
  function reset() { q.value = ""; set.value = ""; clim.value = ""; ev.value = ""; eq.value = ""; eqs.value = "inc"; type = ""; page = 1; starts(); types.forEach(function (x, i) { x.setAttribute("aria-pressed", String(i === 0)); }); keep(); run(); }
  types.forEach(function (b) { b.addEventListener("click", function () { type = b.dataset.type; page = 1; types.forEach(function (x) { x.setAttribute("aria-pressed", String(x === b)); }); run(); }); });
  var timer = 0;
  q.addEventListener("input", function () { clearTimeout(timer); timer = setTimeout(function () { page = 1; run(); keep(); }, 120); });
  [set, clim, ev, eq, eqs].forEach(function (el) { el.addEventListener("change", function () { page = 1; starts(); run(); keep(); }); });
  var hs = location.hash.indexOf("#start-") === 0 && $(location.hash.slice(1)); if (hs) { if (hs.tagName === "DETAILS") hs.open = true; hs.scrollIntoView({ block: "start" }); }
  $("sol-reset").addEventListener("click", reset);

  /* ---- the comparison: eight criteria, each in the card's own words, read from the record pages ---- */
  var pages = {};
  function getCard(id) {
    if (pages[id]) return pages[id];
    pages[id] = fetch("/solutions/" + id + "/", { credentials: "same-origin" }).then(function (r) { if (!r.ok) throw new Error(r.status); return r.text(); }).then(function (t) {
      var d = new DOMParser().parseFromString(t, "text/html"), c = d.getElementById(id); if (!c) throw new Error("card"); var h = c.querySelector(".sol-h"); if (h) names[id] = h.textContent; return c;
    }).catch(function () { delete pages[id]; return null; });
    return pages[id];
  }
  function field(card, f) { var el = card.querySelector('.sol-f[data-f="' + f + '"]'); if (!el) return ""; var c = el.cloneNode(true); var h = c.querySelector("h4"); if (h) h.remove(); [].forEach.call(c.querySelectorAll(".sol-usd,.sol-whyhere"), function (n) { n.remove(); }); return c.innerHTML.trim(); }
  function clamp(html) { var d = document.createElement("div"); d.innerHTML = html.replace(/<\/(p|li)>/g, "</$1> "); var t = d.textContent.replace(/\s+/g, " ").trim(); if (t.length <= 420) return html; var cut = t.slice(0, 400).replace(/\s+\S*$/, ""); return "<p>" + esc(cut) + '… <span class="sol-note">More in the full record.</span></p>'; }
  function useRow(card, label) { var dts = card.querySelectorAll(".sol-usedl dt"); for (var i = 0; i < dts.length; i++) if (dts[i].textContent === label) { var c = dts[i].nextElementSibling.cloneNode(true); [].forEach.call(c.querySelectorAll(".sol-note"), function (n) { if (/^More under/.test(n.textContent)) n.remove(); }); return c.innerHTML; } return ""; }
  var GAP = '<p class="sol-na">Not documented in the sources read.</p>';
  var CRIT = [
    ["What it changes", function (c) { return clamp(field(c, "how-it-works")) || GAP; }],
    ["Why it is here", function (c) { var w = whyHtml(c.id); return w ? w.replace(/<h4>[^<]*<\/h4>/, "") : '<p class="sol-note">From the solutions library. Not linked to a city issue in this view.</p>'; }],
    ["Evidence", function (c) { var t = c.querySelector("summary .ev-tag"); return (t ? "<p><b>" + esc(t.textContent) + ".</b> " + esc(t.getAttribute("title") || "") + "</p>" : "") + (clamp(field(c, "evidence")) || GAP); }],
    ["Who may be missed, access and affordability", function (c) { return clamp(field(c, "fairness-and-risks")) + (useRow(c, "Access requirements") ? '<p class="sol-note">Access:</p>' + useRow(c, "Access requirements") : "") || GAP; }],
    ["Conditions, and what interrupts it", function (c) { return (clamp(field(c, "what-makes-it-work")) + clamp(field(c, "what-could-stop-it"))) || GAP; }],
    ["Who acts, who pays, upkeep", function (c) { return (field(c, "who-acts") + clamp(field(c, "who-pays")) + clamp(field(c, "upkeep"))) || GAP; }],
    ["Costs, in the record’s own currency", function (c) { return field(c, "rough-cost") || GAP; }],
    ["Full record", function (c) { return '<p><a href="/solutions/' + c.id + '/">Open the full record<span class="visually-hidden">: ' + esc(title(c.id)) + "</span></a></p>"; }]
  ];
  function compare() {
    if (list.length < 2) { cmpEl.hidden = true; return Promise.resolve(); }
    cmpEl.hidden = false; cmpEl.innerHTML = '<h2 id="compare-h" class="sol-gh">Compare ' + list.length + ' options</h2><p class="sol-gp" role="status">Loading the records…</p>';
    return Promise.all(list.map(getCard)).then(function (cs) {
      var lost = list.filter(function (id, i) { return !cs[i]; }); cs = cs.filter(Boolean);
      if (cs.length < 2) { cmpEl.innerHTML = '<h2 id="compare-h" class="sol-gh">Compare</h2><p class="cs-note cs-note--watch" role="status"><span class="cs-note__label">Could not load</span> The records could not be loaded. Each one is still on its own page.</p>'; return; }
      var head = cs.map(function (c) { return '<th scope="col">' + esc(title(c.id)) + "</th>"; }).join("");
      var rows = CRIT.map(function (k) { return '<tr><th scope="row">' + k[0] + "</th>" + cs.map(function (c) { return "<td>" + k[1](c) + "</td>"; }).join("") + "</tr>"; }).join("");
      var phone = CRIT.map(function (k) { return '<div class="sol-cmp__crit"><h3>' + k[0] + "</h3><ul>" + cs.map(function (c) { return "<li><b>" + esc(title(c.id)) + "</b>" + k[1](c) + "</li>"; }).join("") + "</ul></div>"; }).join("");
      cmpEl.innerHTML = '<h2 id="compare-h" class="sol-gh">Compare ' + cs.length + ' options</h2><p class="sol-gp">Side by side in each record’s own words. Not a ranking: the order is the order you chose. Costs stay in the currency the source used and are never converted or added up.</p>' +
        (lost.length ? '<p class="sol-note">Not loaded: ' + esc(lost.map(title).join(", ")) + ".</p>" : "") +
        '<div class="sol-cmp__wide" role="region" aria-label="Comparison table" tabindex="0"><table class="sol-cmp"><thead><tr><td></td>' + head + "</tr></thead><tbody>" + rows + "</tbody></table></div>" +
        '<div class="sol-cmp__narrow">' + phone + "</div>" +
        '<p class="sol-tray__go"><a class="sol-btn" href="' + esc(planUrl()) + '">Review in plan</a> <a class="sol-btn" href="/plan/investment/compare/?solutions=' + cs.map(function (c) { return encodeURIComponent(c.id); }).join(",") + '">Compare as investment options</a> <button type="button" class="sol-btn" data-sol-print>Print shortlist</button> <a class="sol-btn" href="#shortlist">Back to the list</a></p>';
    });
  }
  function onHash() { if (location.hash === "#compare") { (scope.city ? loadManifest() : Promise.resolve()).then(compare).then(function () { if (!cmpEl.hidden) { cmpEl.scrollIntoView({ block: "start" }); cmpEl.focus({ preventScroll: true }); } }); } else cmpEl.hidden = true; }
  window.addEventListener("hashchange", onHash);
  function printShort() {
    var root = document.documentElement;
    var go = function () { root.classList.add("sol-printing"); var done = function () { root.classList.remove("sol-printing"); if (location.hash !== "#compare") cmpEl.hidden = true; window.removeEventListener("afterprint", done); }; window.addEventListener("afterprint", done); window.print(); };
    if (list.length >= 2) compare().then(go);
    else Promise.all(list.map(getCard)).then(function (cs) { cmpEl.innerHTML = '<h2 id="compare-h" class="sol-gh">Shortlist</h2>' + cs.filter(Boolean).map(function (c) { return "<h3>" + esc(title(c.id)) + "</h3>" + CRIT.slice(0, 7).map(function (k) { return "<h4>" + k[0] + "</h4>" + k[1](c); }).join(""); }).join(""); cmpEl.hidden = false; go(); });
  }

  renderContext(); tray();
  // the static first page gets its Shortlist buttons; anything in the address that filters loads the index now
  [].forEach.call(listEl.querySelectorAll(".sol-s"), function (li) { var a = li.querySelector("a"); li.insertAdjacentHTML("beforeend", pickBtn(li.getAttribute("data-id"), a ? a.textContent : "")); });
  if (list.length) ensure().then(tray).catch(function () {});
  if (scope.city || scope.badCity || eq.value || q.value || page > 1) run();
  onHash();
})();
