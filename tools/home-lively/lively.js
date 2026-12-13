/* The browser half of tools/home-lively/build.js: sample records behind the evidence bars, the pulse on the security
   card, and a snapshot of any city in the live ticker. Everything stays in the browser: the snapshot reads the readings
   the ticker already saved (localStorage "bth-live-v1"), and the samples come from /home-lively.json on this site. */
(function () {
  "use strict";
  var LV = window.LV; if (!LV) return;
  var T = LV.L, reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  var F = function (t) { var a = arguments; return String(t).replace(/\{(\d)\}/g, function (m, i) { return a[+i + 1]; }); };
  var $ = function (s, r) { return (r || document).querySelector(s); }, $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* 1. the security card's pulse plays once, the first time the card is seen, and again on hover or focus */
  var flow = $(".lv-svg--flow");
  if (flow && !reduce && "IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { flow.classList.add("is-seen"); io.disconnect(); } }); }, { threshold: 0.6 });
    io.observe(flow);
  }

  /* 2. the evidence bars: each part of each bar opens a real record from that part */
  var data = null, wait = null;
  function load() {
    if (data) return Promise.resolve(data);
    if (!wait) wait = fetch("/home-lively.json?v=" + LV.v).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }).then(function (j) { data = j; return j; }, function (e) { wait = null; throw e; });
    return wait;
  }
  var at = {};
  $$("[data-lv-chart]").forEach(function (fig, fi) {
    var keys = $$(".hp-keys li[data-lv]", fig); if (!keys.length) return;
    var box = document.createElement("div"); box.className = "lv-rcpt"; box.id = "lv-rcpt-" + fi; box.hidden = true; box.setAttribute("aria-live", "polite");
    $(".hp-keys", fig).insertAdjacentElement("afterend", box);
    var open = null;
    keys.forEach(function (li) {
      var b = document.createElement("button"); b.type = "button"; b.className = "lv-key"; b.setAttribute("aria-pressed", "false"); b.setAttribute("aria-controls", box.id);
      b.setAttribute("data-lv", li.getAttribute("data-lv"));
      while (li.firstChild) b.appendChild(li.firstChild); li.appendChild(b);
      b.addEventListener("click", function () { show(li.getAttribute("data-lv"), b); });
    });
    $$(".hp-bar li[data-lv]", fig).forEach(function (seg) { seg.addEventListener("click", function () { var k = seg.getAttribute("data-lv"), b = $('.lv-key[data-lv="' + k + '"]', fig); if (b) b.click(); }); });
    function press(b) { $$(".lv-key", fig).forEach(function (x) { x.setAttribute("aria-pressed", String(x === b)); }); $$(".hp-bar li", fig).forEach(function (s) { s.classList.toggle("is-on", !!b && s.getAttribute("data-lv") === (b && b.getAttribute("data-lv"))); }); }
    function close() { box.hidden = true; box.innerHTML = ""; var b = open; open = null; press(null); if (b) b.focus(); }
    function show(k, b) {
      if (open === b) { close(); return; }
      open = b; press(b); box.hidden = false;
      if (!data) box.innerHTML = '<p class="lv-rcpt__note">' + esc(T.sample.loading) + "</p>";
      load().then(function (j) {
        if (open !== b) return;
        var bk = j[k], rs = bk && bk.r || [];
        if (!rs.length) { box.innerHTML = '<p class="lv-rcpt__note">' + esc(T.sample.empty) + "</p>"; return; }
        var i = at[k] = (at[k] || 0) % rs.length, r = rs[i];
        var badge = r.st ? T.status[r.st] : r.k, why;
        if (r.st === "found") why = esc(T.why.found) + " <q>" + esc(r.term) + "</q>";
        else if (r.st === "missing") why = esc(T.why.missing) + " <q>" + esc(r.term) + "</q>";
        else if (r.st === "closed") why = esc(T.why.closed);
        else why = esc(F(T.why.kind, r.k)) + (r.lim ? " " + esc(T.why.limit) + " " + esc(r.lim) : "");
        var meta = [r.by, r.y, r.w].filter(Boolean).map(esc).join(" · ");
        box.innerHTML = '<div class="lv-rcpt__in"><p class="lv-rcpt__k"><span class="lv-badge lv-badge--' + esc(r.st || "kind") + '">' + esc(badge) + "</span> " + esc(T.sample.k) + "</p>" +
          '<p class="lv-rcpt__t"><a href="' + esc(r.u) + '" rel="noopener" target="_blank">' + esc(r.t) + '<span class="lv-vh"> (opens in a new tab)</span></a></p>' +
          (meta ? '<p class="lv-rcpt__m">' + meta + "</p>" : "") + '<p class="lv-rcpt__w">' + why + "</p>" +
          '<p class="lv-rcpt__acts"><button type="button" data-lv-next>' + esc(T.sample.another) + ' <span aria-hidden="true">↻</span></button> <span class="lv-rcpt__n">' + esc(F(T.sample.of, i + 1, rs.length)) + '</span> <button type="button" data-lv-close>' + esc(T.sample.close) + ' <span aria-hidden="true">×</span></button></p></div>';
        $("[data-lv-next]", box).addEventListener("click", function () { at[k] = (at[k] || 0) + 1; open = null; show(k, b); $("[data-lv-next]", box) && $("[data-lv-next]", box).focus(); });
        $("[data-lv-close]", box).addEventListener("click", close);
      }, function () { if (open === b) box.innerHTML = '<p class="lv-rcpt__note">' + esc(T.sample.fail) + "</p>"; });
    }
  });

  /* 3. the live ticker: a city opens a snapshot of its reading, its heat action plan and its dossier */
  var bar = document.getElementById("cs-ticker"); if (!bar) return;
  var C = {}; LV.cities.forEach(function (c) { C[c.id] = c; });
  var card = null, from = null;
  function reading() { try { var j = JSON.parse(localStorage.getItem("bth-live-v1") || "null"); return j && j.cities ? j : null; } catch (e) { return null; } }
  function hm(off) { var d = new Date(Date.now() + (off || 0) * 1000); return ("0" + d.getUTCHours()).slice(-2) + ":" + ("0" + d.getUTCMinutes()).slice(-2); }
  function shut() { if (!card) return; card.remove(); card = null; bar.classList.remove("is-held"); document.removeEventListener("keydown", key); document.removeEventListener("click", out, true); if (from && from.isConnected) from.focus(); from = null; }
  function key(e) { if (e.key === "Escape") { e.preventDefault(); shut(); } }
  function out(e) { if (card && !card.contains(e.target) && !bar.contains(e.target)) shut(); }
  function snap(c, link) {
    if (card) shut(); from = link;
    var j = reading(), d = j && j.cities[c.id], fresh = d && j && Date.now() - j.at < 3 * 3600 * 1000, W = T.city, rows = "";
    if (fresh) {
      rows = "<div><dt>" + esc(W.local) + "</dt><dd>" + hm(d.offset) + "</dd></div><div><dt>" + esc(W.t) + "</dt><dd>" + Math.round(d.t) + " °C</dd></div><div><dt>" + esc(W.feels) + "</dt><dd>" + Math.round(d.feels) + " °C</dd></div>";
      if (c.w && j.wbgt && isFinite(j.wbgt.max)) rows += "<div><dt>" + esc(W.wbgt) + "</dt><dd>" + Number(j.wbgt.max).toFixed(1) + " °C</dd></div>";
    }
    card = document.createElement("div"); card.className = "lv-city"; card.setAttribute("role", "dialog"); card.setAttribute("aria-labelledby", "lv-city-h");
    card.innerHTML = '<div class="lv-city__top"><p class="lv-city__k">' + esc(c.c) + '</p><h2 id="lv-city-h">' + esc(c.n) + '</h2><button type="button" class="lv-city__x" data-lv-x aria-label="' + esc(W.close) + '">×</button></div>' +
      (rows ? '<dl class="lv-city__dl">' + rows + '</dl><p class="lv-city__note">' + esc(W.model) + "</p>" : '<p class="lv-city__note">' + esc(W.none) + "</p>") +
      (c.h ? '<p class="lv-city__pill lv-city__pill--' + (c.s === "plan" ? "ok" : "warn") + '"><span class="lv-vh">' + esc(W.plan) + ': </span><span aria-hidden="true">●</span> ' + esc(c.h) + "</p>" : "") +
      '<p class="lv-city__go"><a href="/cities/' + esc(c.id) + '/" data-goatcounter-click="home-ticker-city">' + esc(F(W.open, c.n)) + ' <span aria-hidden="true">→</span></a></p>';
    document.body.appendChild(card); bar.classList.add("is-held");
    $("[data-lv-x]", card).addEventListener("click", shut); $("[data-lv-x]", card).focus();
    document.addEventListener("keydown", key); setTimeout(function () { document.addEventListener("click", out, true); }, 0);
  }
  bar.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest('a[href^="/story/#city-"]'); if (!a || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button) return;
    var c = C[a.getAttribute("href").slice("/story/#city-".length)]; if (!c) return;
    e.preventDefault(); snap(c, a);
  });
})();
