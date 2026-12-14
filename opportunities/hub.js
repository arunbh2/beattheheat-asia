/* Common Shade: Heat Opportunities, the page script. Without it every card shows, open first, with its status as of the
   build. With it: views, filters (kept in the address, so a filtered view can be shared), statuses recalculated for the moment
   the reader looks and again at the next moment one can change, copy link, saved searches and saved listings in this browser
   only, "Compare terms" for up to three organisational listings (this tab only), the screening questions on a listing page
   (kept in memory only) and print. Rules: hub-core.js. */
(function () {
  "use strict";
  var D = window.OPPDATA, H = window.HubCore; if (!D || !H) return;
  var now = Date.now(), byId = {}; D.items.forEach(function (it) { byId[it.id] = it; });
  var $ = function (s, r) { return (r || document).querySelector(s); }, $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  $$("[data-js]").forEach(function (el) { if (!el.hasAttribute("data-cmpbar") && !el.hasAttribute("data-savedl")) el.hidden = false; });
  // statuses as of now, on every card and listing page (the build's statuses are only as fresh as the build)
  function statuses() {
    $$("[data-id]").forEach(function (c) { var it = byId[c.getAttribute("data-id")]; if (!it) return;
      var l = H.lifecycle(it, now), v = H.verification(it, now), a = $("[data-life]", c), b = $("[data-ver]", c), dl = $("[data-dl]", c), vo = $("[data-vo]", c);
      if (a) { a.textContent = l.label; a.title = l.why; } if (b) { b.textContent = v.label; b.title = v.why; } if (dl) dl.textContent = H.deadlineLabel(it, now);
      if (vo) vo.hidden = !H.verifiedOpen(it, now); });
    $$("[data-src-act]").forEach(function (a) { var it = D.items[0], s = H.sourceAction(it, now); a.href = s.url; a.firstChild.nodeValue = s.label; });
  }
  statuses();
  var store = { get: function (k, d) { try { return JSON.parse(localStorage.getItem(k)) || d; } catch (e) { return d; } }, set: function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } } };
  var tab = { get: function (k, d) { try { return JSON.parse(sessionStorage.getItem(k)) || d; } catch (e) { return d; } }, set: function (k, v) { try { sessionStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } } };
  function flash(btn, text) { var t = btn.textContent; btn.textContent = text; setTimeout(function () { btn.textContent = t; }, 1600); }
  function copy(text, btn) { if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(function () { flash(btn, "Copied"); }, function () { flash(btn, "Could not copy"); }); else flash(btn, "Could not copy"); }
  $$("[data-copy]").forEach(function (b) { b.addEventListener("click", function () { copy(b.getAttribute("data-copy"), b); }); });
  $$("[data-print]").forEach(function (b) { b.addEventListener("click", function () { window.print(); }); });
  // saved listings (this device only)
  var saved = store.get("cs-opp-saved", []), onSaved = function () {};
  $$("[data-save]").forEach(function (b) { var id = b.getAttribute("data-save"), on = saved.indexOf(id) > -1; b.setAttribute("aria-pressed", on); b.textContent = on ? "Saved" : "Save";
    b.addEventListener("click", function () { var i = saved.indexOf(id); if (i > -1) saved.splice(i, 1); else saved.push(id); var ok = store.set("cs-opp-saved", saved); var on2 = saved.indexOf(id) > -1;
      b.setAttribute("aria-pressed", on2); b.textContent = ok ? (on2 ? "Saved" : "Save") : "Not saved (storage off)"; onSaved(); }); });

  // a listing page: the screening questions. Answers live in this page's memory only: never stored, never in the address.
  var scr = $("[data-screen]");
  if (scr) {
    var it0 = D.items[0], out = $("[data-sc-out]", scr), W = window.OPPWORDS || {};
    var drawScreen = function () { var ans = {}; $$("[data-sc]", scr).forEach(function (s) { if (s.value) ans[s.getAttribute("data-sc")] = s.value; });
      if (!ans.work && !ans.lead && !ans.type) { out.innerHTML = "<p class=\"fo-sub\">" + esc(W.none || "Choose an answer to see what the terms say.") + "</p>"; return; }
      var r = H.screen(it0, ans, now), li = function (x) { return "<li>" + esc(x) + "</li>"; };
      out.innerHTML = "<h3>" + esc(W.say || "What the terms say") + "</h3><ul class=\"he-list\">" + r.say.map(li).join("") + "</ul>" +
        (r.check.length ? "<h3>" + esc(W.check || "What to check") + "</h3><ul class=\"he-list\">" + r.check.map(li).join("") + "</ul>" : ""); };
    scr.addEventListener("change", drawScreen);
  }

  var form = $(".op-filters");
  // the next moment a status can change: recalculate then, with no network
  function schedule() { var t = H.nextBoundary(D.items, now); if (!t) return; var ms = Math.min(t - Date.now() + 1000, 2147483000); if (ms > 0) setTimeout(function () { now = Date.now(); statuses(); if (form) run(false); schedule(); }, ms); }
  schedule();
  if (!form) return; // a listing page stops here

  var openList = $(".op-list[data-list]:not([data-archive])"), archList = $(".op-list[data-archive]"), wideh = $("[data-wideh]");
  var cards = $$(".op-list [data-id]"), count = $("[data-count]"), none = $("[data-none]"), arch = $("#archive"), widen = $("[data-widen]"), colhead = $("[data-colhead]"), clearone = $("[data-clearone]");
  var state = H.readState(location.search);
  var LABEL = {}; $$("[data-f]", form).forEach(function (el) { var l = el.closest("label"); if (l) LABEL[el.getAttribute("data-f")] = (l.querySelector("span") || l).textContent.replace(/\s+/g, " ").trim(); });
  function fill() { $$("[data-f]", form).forEach(function (el) { var k = el.getAttribute("data-f");
    if (k === "relall") el.checked = state.rel === "all"; else if (el.type === "checkbox") el.checked = state[k] === el.value; else el.value = state[k] || ""; });
    $$("[data-view]").forEach(function (a) { var on = (state.view || "open") === a.getAttribute("data-view"); if (on) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current"); }); }
  // keep each card in the list its status puts it in (open or archive), in order, and the regional group after its heading
  function place(kinds) {
    var f = document.activeElement, sorted = cards.slice().sort(function (a, b) { return H.compare(byId[a.getAttribute("data-id")], byId[b.getAttribute("data-id")], now); });
    var named = [], wide = [], closed = [];
    sorted.forEach(function (c) { var it = byId[c.getAttribute("data-id")]; if (H.isArchived(it, now)) closed.push(c); else if (kinds[it.id] === "wide") wide.push(c); else named.push(c); });
    var want = named.concat([wideh], wide), cur = Array.prototype.slice.call(openList.children);
    if (want.some(function (el, i) { return cur[i] !== el; })) want.forEach(function (el) { openList.appendChild(el); });
    var curA = Array.prototype.slice.call(archList.children).filter(function (el) { return el.hasAttribute("data-id"); });
    if (closed.some(function (el, i) { return curA[i] !== el; })) { var p = archList.querySelector(":scope > p"); if (p && closed.length) p.remove(); closed.forEach(function (el) { archList.appendChild(el); }); }
    if (f && f !== document.activeElement && document.contains(f)) f.focus({ preventScroll: true });
  }
  function run(push) {
    var n = 0, nNet = 0, vo = 0, unpaid = 0, nWide = 0, kinds = {}, allOrg = true;
    cards.forEach(function (c) { var it = byId[c.getAttribute("data-id")]; if (!it) return;
      var k = H.matchKind(it, state, now); kinds[it.id] = k;
      if (!k && state.country && state.widen !== "1" && H.matchKind(it, Object.assign({}, state, { widen: "1" }), now) === "wide") nWide++;
      c.hidden = !k; if (k) { n++; if (H.verifiedOpen(it, now)) vo++; if (it.who === "organisation" && H.terms(it).unpaid) unpaid++; if (it.who !== "organisation") allOrg = false;
        var g = $("[data-geo]", c); if (g) { if (state.country && it.who === "organisation") { var gf = H.geoFinding(it, state.country); g.textContent = gf.text; g.hidden = false; } else g.hidden = true; } }
      else if (it.rel === "network" && state.rel !== "all" && H.matchKind(it, Object.assign({}, state, { rel: "all" }), now)) nNet++; });
    place(kinds);
    var wideShown = cards.some(function (c) { return !c.hidden && kinds[c.getAttribute("data-id")] === "wide"; });
    wideh.hidden = !wideShown;
    var inArch = (state.view === "archive"); arch.hidden = !inArch && !cards.some(function (c) { return !c.hidden && arch.contains(c); });
    var v = (H.VIEWS.filter(function (x) { return x[0] === (state.view || "open"); })[0] || [, "Current listings"])[1];
    count.textContent = n + (n === 1 ? " listing" : " listings") + (inArch ? "" : " · " + vo + " verified open") + (unpaid ? " · " + unpaid + " of them unpaid" : "") + " (" + v.toLowerCase() + ")" + (nNet ? "; " + nNet + " more at heat-network organisations if you include them." : ".");
    // the regional group: listings for organisations whose scope is a region or is not recorded, never counted as the country
    widen.hidden = !(state.country && (nWide || state.widen === "1"));
    if (!widen.hidden) { var cn = H.cnameOf(state.country);
      widen.innerHTML = state.widen === "1" ? esc("Showing listings whose scope is regional or not recorded, after those that name " + cn + ". Check their terms. ") + "<button type=\"button\" class=\"fo-btn\" data-widen-off>Show only listings that name " + esc(cn) + "</button>"
        : esc(nWide + (nWide === 1 ? " more listing has" : " more listings have") + " a regional or unrecorded scope that may or may not include " + cn + ". ") + "<button type=\"button\" class=\"fo-btn\" data-widen-on>Show them separately</button>"; }
    colhead.hidden = !(n && allOrg); openList.classList.toggle("op-list--rows", !colhead.hidden);
    none.hidden = n > 0;
    if (!n) drawClearOne(); else clearone.innerHTML = "";
    if (push) history.replaceState(null, "", location.pathname + H.writeState(state) + location.hash);
  }
  // near a zero result: one button per filter that would bring listings back on its own
  function drawClearOne() {
    var keys = Object.keys(state).filter(function (k) { return state[k] && k !== "view" && k !== "widen"; }), html = "";
    keys.forEach(function (k) { var s = Object.assign({}, state); delete s[k]; var m = cards.filter(function (c) { return H.matchKind(byId[c.getAttribute("data-id")], s, now); }).length;
      if (m) html += "<button type=\"button\" class=\"fo-btn\" data-clear-k=\"" + esc(k) + "\">Clear this filter: " + esc(k === "q" ? "search “" + state.q + "”" : (LABEL[k] || k)) + " (" + m + " " + (m === 1 ? "listing" : "listings") + ")</button> "; });
    clearone.innerHTML = html;
  }
  if (clearone) clearone.addEventListener("click", function (e) { var b = e.target.closest("[data-clear-k]"); if (!b) return; delete state[b.getAttribute("data-clear-k")]; fill(); run(true); });
  if (widen) widen.addEventListener("click", function (e) { if (e.target.closest("[data-widen-on]")) state.widen = "1"; else if (e.target.closest("[data-widen-off]")) delete state.widen; else return; run(true); widen.querySelector("button") && widen.querySelector("button").focus(); });
  form.addEventListener("input", function (e) { var el = e.target, k = el.getAttribute("data-f"); if (!k) return;
    if (k === "relall") { if (el.checked) state.rel = "all"; else delete state.rel; }
    else if (el.type === "checkbox") { if (el.checked) state[k] = el.value; else delete state[k]; }
    else if (el.value) state[k] = el.value; else delete state[k];
    if (k === "rel" && el.value) { var ra = $("[data-f=relall]", form); if (ra) ra.checked = false; }
    if (k === "country") delete state.widen;
    run(true); });
  $$("[data-view]").forEach(function (a) { a.addEventListener("click", function (e) { e.preventDefault(); state.view = a.getAttribute("data-view"); if (state.view === "open") delete state.view; fill(); run(true); }); });
  $$(".op-paths a").forEach(function (a) { a.addEventListener("click", function (e) { e.preventDefault(); state = H.readState(a.getAttribute("href")); fill(); run(true); $("#find").scrollIntoView(); }); });
  $("[data-reset]").addEventListener("click", function () { state = {}; fill(); run(true); });
  $("[data-copyview]").addEventListener("click", function (e) { copy(location.href, e.target); });
  // saved searches (this device only)
  var box = $("[data-saved]"), list = $("[data-saved-list]");
  function drawSaved() { var s = store.get("cs-opp-searches", []); box.hidden = !s.length; list.innerHTML = "";
    s.forEach(function (q, i) { var li = document.createElement("li"), a = document.createElement("a"), x = document.createElement("button");
      a.href = location.pathname + q; a.textContent = q.replace(/^\?/, "").replace(/&/g, " · ").replace(/=/g, ": ") || "All current"; a.addEventListener("click", function (e) { e.preventDefault(); state = H.readState(q); fill(); run(true); });
      x.type = "button"; x.className = "fo-btn"; x.textContent = "Remove"; x.addEventListener("click", function () { s.splice(i, 1); store.set("cs-opp-searches", s); drawSaved(); });
      li.appendChild(a); li.appendChild(document.createTextNode(" ")); li.appendChild(x); list.appendChild(li); }); }
  $("[data-savesearch]").addEventListener("click", function (e) { var s = store.get("cs-opp-searches", []), q = H.writeState(state); if (s.indexOf(q) < 0) s.unshift(q);
    flash(e.target, store.set("cs-opp-searches", s.slice(0, 10)) ? "Saved on this device" : "Not saved (storage off)"); drawSaved(); });
  // saved listings, gathered in one place (this device only)
  var sl = $("[data-savedl]"), slBody = $("[data-savedl-body]"), slN = $("[data-savedn]");
  function drawSavedListings() { var ids = saved.filter(function (id) { return byId[id]; }); sl.hidden = !ids.length; slN.textContent = "(" + ids.length + ")";
    slBody.innerHTML = "<ul class=\"op-savedl__list\">" + ids.map(function (id) { var it = byId[id], l = H.lifecycle(it, now);
      return "<li><a href=\"/opportunities/" + esc(id) + "/\">" + esc(it.title) + "</a> <span class=\"fo-sub\">" + esc(it.org_name) + " · " + esc(l.label) + " · " + esc(H.deadlineLabel(it, now)) + "</span></li>"; }).join("") + "</ul><p class=\"fo-sub\">Kept in this browser only.</p>"; }
  onSaved = drawSavedListings;

  // Compare terms: up to three organisational listings, this tab only (sessionStorage), a return path that carries ids only
  var CMP = "cs-funding-compare-v1", cmpBar = $("[data-cmpbar]"), cmpView = $("#compare-terms");
  var cmp = (function () { var h = /[#&]compare=([\w,-]+)/.exec(location.hash), ids = h ? h[1].split(",") : tab.get(CMP, []);
    return ids.filter(function (id, i, a) { return byId[id] && byId[id].who === "organisation" && a.indexOf(id) === i; }).slice(0, 3); }());
  tab.set(CMP, cmp);
  var ROWS = [["Kind of support", function (it) { return H.PURPOSE[H.purposeOf(it)] || ""; }],
    ["Money and its basis", function (it) { var t = H.terms(it); return t.short + (t.amount && t.amount !== t.short ? " · " + t.amount : ""); }],
    ["Who may lead", function (it) { return it.lead_text || it.elig_text || "Not stated"; }],
    ["Where the work happens", function (it) { return it.geo_text || "Not stated"; }],
    ["How to approach it", function (it) { return (it.access || []).map(function (a) { return (window.FundCore && window.FundCore.ACCESS_LABEL[a]) || a; }).join("; ") || "Not stated"; }],
    ["First deadline", function (it) { return H.deadlineLabel(it, now); }],
    ["Status and check", function (it) { return H.lifecycle(it, now).label + " · " + H.verification(it, now).label; }]];
  function cmpText() { return cmp.map(function (id) { var it = byId[id]; return it.title + " (" + it.org_name + ")\n" + ROWS.map(function (r) { return "- " + r[0] + ": " + r[1](it); }).join("\n") + "\n" + location.origin + "/opportunities/" + id + "/"; }).join("\n\n") + "\nCheck the original terms before acting. From Common Shade."; }
  function drawCmp(show) {
    $$("[data-cmp]").forEach(function (b) { var on = cmp.indexOf(b.getAttribute("data-cmp")) > -1; b.setAttribute("aria-pressed", on); b.textContent = on ? "In comparison" : "Compare terms"; b.disabled = !on && cmp.length >= 3; });
    cmpBar.hidden = !cmp.length;
    cmpBar.innerHTML = cmp.length ? "<p><b>" + cmp.length + " of 3 to compare.</b> <a class=\"fo-next\" href=\"#compare=" + cmp.join(",") + "\" data-cmp-open>Compare terms</a> <button type=\"button\" class=\"fo-btn\" data-cmp-clear>Clear comparison</button></p>" : "";
    if (!show || !cmp.length) { cmpView.hidden = true; return; }
    var head = "<tr><th scope=\"col\">Question</th>" + cmp.map(function (id) { return "<th scope=\"col\"><a href=\"/opportunities/" + esc(id) + "/\">" + esc(byId[id].title) + "</a><span class=\"fo-sub\">" + esc(byId[id].org_name) + "</span></th>"; }).join("") + "</tr>";
    var body = ROWS.map(function (r) { return "<tr><th scope=\"row\">" + esc(r[0]) + "</th>" + cmp.map(function (id) { return "<td>" + esc(r[1](byId[id])) + "</td>"; }).join("") + "</tr>"; }).join("");
    cmpView.innerHTML = "<h2 id=\"cmp-h\">Compare terms</h2><p class=\"fo-sub\">The listings' own terms, side by side, as published. Nothing here is scored or ranked; check the original terms before acting.</p>" +
      "<div class=\"op-cmpv__wrap\" role=\"region\" aria-label=\"Terms compared\" tabindex=\"0\"><table class=\"op-cmpv__t\"><thead>" + head + "</thead><tbody>" + body + "</tbody></table></div>" +
      "<p class=\"fo-actions\"><a class=\"fo-next\" href=\"/plan/#review-funding?ids=" + cmp.join(",") + "\">Add to funding review</a> <button type=\"button\" class=\"fo-btn\" data-cmp-copy>Copy comparison</button> <button type=\"button\" class=\"fo-btn\" data-print>Print</button> <button type=\"button\" class=\"fo-btn\" data-cmp-close>Close comparison</button></p>";
    cmpView.hidden = false;
  }
  function setCmp(next) { cmp = next; tab.set(CMP, cmp); var open = !cmpView.hidden; if (!cmp.length && /compare=/.test(location.hash)) history.replaceState(null, "", location.pathname + location.search); drawCmp(open && cmp.length > 0); }
  document.addEventListener("click", function (e) {
    var b = e.target.closest("[data-cmp]"); if (b) { var id = b.getAttribute("data-cmp"), i = cmp.indexOf(id); var n2 = cmp.slice(); if (i > -1) n2.splice(i, 1); else if (n2.length < 3) n2.push(id); setCmp(n2); b.focus(); return; }
    if (e.target.closest("[data-cmp-open]")) { e.preventDefault(); history.replaceState(null, "", location.pathname + location.search + "#compare=" + cmp.join(",")); drawCmp(true); cmpView.focus(); return; }
    if (e.target.closest("[data-cmp-clear]")) { setCmp([]); return; }
    if (e.target.closest("[data-cmp-close]")) { history.replaceState(null, "", location.pathname + location.search); drawCmp(false); var o = $("[data-cmp-open]"); if (o) o.focus(); return; }
    var c = e.target.closest("[data-cmp-copy]"); if (c) { copy(cmpText(), c); return; }
    if (e.target.closest("#compare-terms [data-print]")) window.print();
  });
  var direct = /[#&]compare=/.test(location.hash);
  drawSaved(); drawSavedListings(); fill(); run(false); drawCmp(direct);
  if (direct && cmp.length) cmpView.focus();
}());
