// India, district by district: the page script (tools/build-atlas-india.js writes the page and window.IHA).
// Adds the measure and figure choosers (kept in the address as ?ind=&view=&district=), recolours the map on the one
// national scale from atlas-core.js, opens a district's panel on a state page, and on the national page loads the map's
// values (map.json) only when a reader changes the view, with loading, no-network and error states. Without
// JavaScript the page shows the first view and every figure is in the tables.
(function () {
  "use strict";
  var D = window.IHA, A = window.CSAtlasIndia;
  if (!D || !A) return;
  var Wd = D.words, IND = Wd.IND, VIEWS = Wd.VIEWS, W = Wd.W;
  var $ = function (s, r) { return (r || document).querySelector(s); }, $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var form = $("[data-iha-controls]"), status = $("[data-iha-status]"), legendEl = $("[data-iha-legend]"), cap = $("[data-iha-caption]"), panel = $("[data-iha-panel]");
  if (!form) return;
  var MAP = null, loading = false, domains = D.domains || null;
  var state = { ind: D.ind, view: D.view, district: null };

  function view(id) { for (var i = 0; i < VIEWS.length; i++) if (VIEWS[i].id === id) return VIEWS[i]; return VIEWS[0]; }
  function read() {
    var q = new URLSearchParams(location.search), ind = q.get("ind"), v = q.get("view"), d = q.get("district");
    if (ind && IND[ind]) state.ind = ind;
    if (v && VIEWS.some(function (x) { return x.id === v; })) state.view = v;
    if (d && /^[a-z0-9-]{1,60}$/.test(d)) state.district = d;
  }
  function write() {
    var q = new URLSearchParams(location.search);
    q.set("ind", state.ind); q.set("view", state.view);
    if (state.district) q.set("district", state.district); else q.delete("district");
    try { history.replaceState(null, "", location.pathname + "?" + q.toString() + location.hash); } catch (e) { /* the page still works */ }
  }
  function fmt(v, ind, sign) {
    if (v == null || !isFinite(v)) return W.heldShort;
    var I = IND[ind], deg = I.unit === "°C", r = +(+v).toFixed(deg ? 1 : 0) || 0, s = (sign && r > 0 ? "+" : "") + r.toFixed(deg ? 1 : 0);
    if (deg) return s + " °C";
    var u = sign ? (I.unit === "days in a row" ? "days" : I.unit.replace(" a year", "")) : I.unit;
    return s + " " + (Math.abs(Math.round(v)) === 1 ? u.replace(/^days/, "day").replace(/^nights/, "night") : u);
  }
  function colourOf(v, dom) { if (v == null || !dom) return null; return dom.diverging ? A.diverge(v, dom.max) : A.colour(v, dom.lo, dom.hi); }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;" }[c]; }); }

  function legend(dom) {
    if (!legendEl) return;
    var I = IND[state.ind], vw = view(state.view);
    if (!dom) { legendEl.innerHTML = "<p class=\"sol-note\">" + esc(W.empty) + "</p>"; return; }
    var stops = dom.diverging ? A.DIVERGE : A.SCALE, ticks = dom.diverging ? [-dom.max, 0, dom.max] : [dom.lo, (dom.lo + dom.hi) / 2, dom.hi];
    var lab = function (t, i) { return (dom.diverging && t > 0 ? "+" : "") + (I.unit === "°C" ? t.toFixed(t % 1 ? 1 : 0) : Math.round(t)) + (!dom.diverging && i === 2 ? " or more" : ""); };
    legendEl.innerHTML = "<p class=\"iha-legend__h\"><b>" + esc(I.label) + "</b>: " + esc(vw.label.toLowerCase()) + ", " + esc(I.unit) + "</p>" +
      "<div class=\"iha-legend__bar\" style=\"background:linear-gradient(to right, " + stops.join(", ") + ")\" aria-hidden=\"true\"></div>" +
      "<div class=\"iha-legend__ticks\" aria-hidden=\"true\">" + ticks.map(function (t, i) { return "<span>" + esc(lab(t, i)) + "</span>"; }).join("") + "</div>" +
      "<p class=\"iha-legend__keys\"><span class=\"iha-key iha-key--held\" aria-hidden=\"true\"></span> " + esc(W.heldShort) + ", or too small for the grid" + (dom.diverging ? ". Blue: fewer, or cooler; ember: more, or hotter" : "") + ".</p>";
  }
  function caption() { if (cap) cap.textContent = IND[state.ind].label + ", " + view(state.view).label.toLowerCase() + "."; }

  // ---- state pages: figures are inline ------------------------------------------------------------------------------
  function districtValue(d, ind, vid) {
    if (vid === "normal" || vid === "recent" || vid === "change") { var o = d.o[ind]; return o ? o[{ normal: 0, recent: 1, change: 2 }[vid]] : null; }
    var p = d.p[ind]; return p && p[vid] ? p[vid][0] : null;
  }
  function paintState() {
    var dom = domains[state.ind + "|" + state.view], vw = view(state.view);
    $$(".iha-map a.iha-d", $("#map")).forEach(function (a) {
      var id = a.getAttribute("data-d"), d = D.data.districts.filter(function (x) { return x.id === id; })[0], v = d ? districtValue(d, state.ind, state.view) : null, c = colourOf(v, dom);
      a.firstChild.setAttribute("fill", c || "url(#iha-hatch)");
      a.setAttribute("aria-label", (d ? d.name : id) + ": " + (v == null ? ((d && d.w && d.w[state.ind]) || W.heldShort).toLowerCase() : fmt(v, state.ind, vw.diverging)));
    });
    legend(dom); caption();
    if (state.district) open(state.district, false);
  }
  function open(id, focus) {
    var d = D.data.districts.filter(function (x) { return x.id === id; })[0];
    if (!d || !panel) return;
    state.district = id; write();
    $$(".iha-map a.is-on").forEach(function (a) { a.classList.remove("is-on"); });
    var a = $(".iha-map a[data-d=\"" + id + "\"]"); if (a) a.classList.add("is-on");
    var rows = Object.keys(IND).map(function (ind) {
      var o = d.o[ind], p = d.p[ind], I = IND[ind], li = [];
      if (o) {
        li.push("<b>" + fmt(o[0], ind) + "</b>, 1991-2020" + (o[5] ? " (" + esc(W.stateOnly.toLowerCase()) + ")" : ""));
        li.push(fmt(o[1], ind) + ", the last ten years");
        li.push(fmt(o[2], ind, true) + " across the record" + (o[3] ? "" : ", not a clear trend"));
      } else li.push(esc((d.w && d.w[ind]) || W.heldShort));
      if (p && p["ssp245|2041-2060"]) { var e = p["ssp245|2041-2060"]; li.push(fmt(e[0], ind, true) + " by 2041-2060, SSP2-4.5 (" + fmt(e[1], ind, true) + " to " + fmt(e[2], ind, true) + "; " + e[3] + " of " + e[4] + " models agree)"); }
      return "<dt>" + esc(I.label) + "</dt><dd><ul>" + li.map(function (x) { return "<li>" + x + "</li>"; }).join("") + "</ul></dd>";
    }).join("");
    var plans = d.plans && d.plans.length ? "<p><b>" + esc(W.plans) + "</b></p><ul>" + d.plans.map(function (p) { return "<li><a href=\"/resources/heat-action-plans/india/#" + esc(p[0]) + "\">" + esc(p[1]) + "</a> (" + esc(p[2]) + ")</li>"; }).join("") + "</ul>" : "";
    var C = D.words.COND || {}, OV = D.words.OV, cond = d.c && Object.keys(C).length ? "<p><b>" + esc(W.condPanel) + "</b></p><ul>" + Object.keys(C).map(function (k) { return "<li>" + esc(C[k]) + ": " + (d.c[k] == null ? esc(W.notRead.toLowerCase()) : (+d.c[k]).toFixed(1) + "%") + "</li>"; }).join("") +
      (d.ov === undefined ? "" : "<li>" + esc(OV[0]) + ": " + esc((d.ov === true ? OV[1] : d.ov === false ? OV[2] : OV[3]).toLowerCase()) + "</li>") + "</ul><p class=\"sol-note\"><a href=\"#c-" + esc(d.id) + "\">" + esc(W.condNav) + "</a></p>" : "";
    panel.innerHTML = "<h3 tabindex=\"-1\">" + esc(d.name) + "</h3><dl>" + rows + "</dl>" + cond + plans + "<p class=\"sol-note\"><a href=\"#d-" + esc(d.id) + "\">The district's row in the tables</a></p>";
    if (focus) panel.querySelector("h3").focus();
  }

  // ---- the national page: values load on first change ---------------------------------------------------------------
  function paintIndia() {
    var key = state.ind + "|" + state.view, dom = MAP.domains[key], vals = MAP.views[key];
    var idx = {}; MAP.order.forEach(function (k, i) { idx[k] = i; });
    var kind = view(state.view).kind === "observed" ? 0 : 1;
    $$(".iha-map--india path[data-k]").forEach(function (p) {
      var k = p.getAttribute("data-k"), i = idx[k], v = vals && i != null ? vals[i] : null, c = colourOf(v, dom), u = MAP.units[k.split("/")[0]];
      p.setAttribute("fill", c || "url(#iha-hatch)");
      p.style.stroke = c && u && u[kind] === "state" ? c : "";
    });
    legend(dom); caption();
    if (status) status.textContent = vals ? "" : W.empty;
  }
  function loadMap(then) {
    if (MAP) return then();
    if (loading) return;
    loading = true; if (status) status.textContent = W.loading;
    fetch(D.map, { credentials: "same-origin" }).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(function (j) { MAP = j; loading = false; if (status) status.textContent = ""; then(); })
      .catch(function () { loading = false; if (status) status.textContent = W.offline; });
  }

  function apply() {
    write();
    if (D.scope === "india") { if (state.ind === D.ind && state.view === D.view && !MAP) return; loadMap(paintIndia); }
    else paintState();
  }

  // ---- start --------------------------------------------------------------------------------------------------------
  read();
  form.hidden = false; var nj = $("[data-iha-nojs]"); if (nj) nj.hidden = true;
  only(); form.ind.value = state.ind; form.view.value = state.view;
  function only() { // a measure counted only in the observed record has no projected figure: those views are set aside
    var o = IND[state.ind].observedOnly;
    $$("option", form.view).forEach(function (x) { x.disabled = o && view(x.value).kind === "projected"; });
    if (o && view(state.view).kind === "projected") { state.view = "normal"; form.view.value = "normal"; }
  }
  form.addEventListener("change", function () { state.ind = form.ind.value; state.view = form.view.value; only(); apply(); });
  form.addEventListener("submit", function (e) { e.preventDefault(); });
  if (D.scope === "state") {
    $$(".iha-map a.iha-d", $("#map")).forEach(function (a) {
      a.addEventListener("click", function (e) { e.preventDefault(); open(a.getAttribute("data-d"), true); });
    });
    paintState();
  } else if (state.ind !== D.ind || state.view !== D.view) loadMap(paintIndia);
})();
