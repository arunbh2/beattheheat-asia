/* Common Shade: the Heat Clock on the homepage's day band. tools/build-home.js writes /home-clock.js as
   window.HK (the eight moments, read from data/core/HEATWAVE_DAY.json, with the words of tools/home-text.js) followed
   by this file; a small script in the page loads it only as a reader nears the band. Without it the band is the plain list
   of hours, each linking to its film in the story.
   It opens on the moment whose place is nearest that hour now, by the place's own clock, and keeps the stops, the
   scene and the minute-long reader in step. Motion plays once per scene and never loops; it is off under reduced motion
   and the reader's choice is kept in this browser only. No sound, no data sent anywhere. */
(function () {
  "use strict";
  var H = window.HK, root = document.querySelector("[data-hk]");
  if (!H || !root) return;
  var M = H.m, W = H.t, scene = root.querySelector("[data-hk-scene]"), stops = [].slice.call(document.querySelectorAll("#day .hp-hours a"));
  if (!scene || stops.length !== M.length) return;
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  var store = function (k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } };
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var motion = store("cs-hk-motion") ? store("cs-hk-motion") === "on" : !reduce;
  var cur = 0, opener = null, dlg = null;

  // the place's own time, as minutes after midnight and as "02:14"; null where the browser has no time zones
  function placeNow(tz) {
    try {
      var p = new Intl.DateTimeFormat("en-GB", { timeZone: tz, hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(new Date()), h = 0, m = 0;
      p.forEach(function (x) { if (x.type === "hour") h = +x.value % 24; if (x.type === "minute") m = +x.value; });
      return { min: h * 60 + m, text: (h < 10 ? "0" : "") + h + ":" + (m < 10 ? "0" : "") + m };
    } catch (e) { return null; }
  }
  function mins(t) { var a = t.split(":"); return +a[0] * 60 + +a[1]; }
  // the moment whose place is nearest its hour now (a full day is 1440 minutes; the distance wraps round midnight)
  function pick() {
    var best = 0, bestD = 1e9, own = new Date(), ownMin = own.getHours() * 60 + own.getMinutes();
    M.forEach(function (m, i) {
      var n = placeNow(m.tz), at = n ? n.min : ownMin, d = Math.abs(at - mins(m.time));
      d = Math.min(d, 1440 - d);
      if (d < bestD) { bestD = d; best = i; }
    });
    return best;
  }
  function nowLine(m) {
    if (!m.inPlace) return W.anyCity;
    var n = placeNow(m.tz);
    return n ? W.now.replace("{t}", n.text).replace("{p}", m.inPlace) : "";
  }

  function render(i, play) {
    cur = (i + M.length) % M.length;
    var m = M[cur];
    stops.forEach(function (a, j) { if (j === cur) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current"); });
    scene.innerHTML =
      '<div class="hk-art">' + m.svg + '</div><div class="hk-words">' +
      '<p class="hk-stamp" aria-live="polite"><time>' + esc(m.time) + '</time> <span>' + esc(m.place) + '</span></p>' +
      '<p class="hk-now" data-hk-now>' + esc(nowLine(m)) + '</p>' +
      '<h3 class="hk-q">' + esc(m.q) + '</h3>' +
      '<p class="hk-who"><b>' + esc(m.title) + '.</b> ' + esc(m.who) + '.</p>' +
      '<p class="hk-note">' + esc(W.composite) + '</p>' +
      '<p class="hk-go"><button type="button" class="btn btn--cta" data-hk-open>' + esc(W.minute) + ' <span aria-hidden="true">→</span></button> ' +
      '<button type="button" class="btn btn--ghost" data-hk-next>' + esc(W.next) + '</button></p></div>';
    scene.classList.remove("is-play");
    if (play && motion) { void scene.offsetWidth; scene.classList.add("is-play"); }
  }

  // the minute-long reader: the film, the story, its fact and source, and where the evidence is
  function fill() {
    var m = M[cur], ev = "";
    if (m.loops.length) ev += '<p class="hk-d__k">' + esc(W.loops) + '</p><ul>' + m.loops.map(function (l) { return '<li><a href="/loops/#' + l.id + '">' + esc(l.name) + '</a></li>'; }).join("") + '</ul>';
    if (m.levers.length) ev += '<p class="hk-d__k">' + esc(W.levers) + '</p><ul>' + m.levers.map(function (l) { return '<li><a href="/actions/#' + l.id + '">' + esc(l.title) + '</a></li>'; }).join("") + '</ul>';
    dlg.querySelector("[data-hk-body]").innerHTML =
      '<p class="hk-stamp"><time>' + esc(m.time) + '</time> <span>' + esc(m.place) + '</span></p>' +
      '<h2 class="hk-d__h" id="hk-d-h">' + esc(m.title) + '</h2><p class="hk-d__who">' + esc(m.who) + '</p>' +
      (m.video ? '<video class="hk-d__film" controls playsinline preload="none" poster="/' + esc(m.poster) + '" src="/' + esc(m.video) + '" aria-label="' + esc(W.watch + ": " + m.title) + '"></video>' : "") +
      '<p class="hk-d__text">' + esc(m.text) + '</p><p class="hk-note">' + esc(W.composite) + '</p>' +
      (m.fact ? '<div class="hk-d__fact"><p class="hk-d__k">' + esc(W.fact) + '</p><p>' + esc(m.fact) + '</p>' + (m.source ? '<p class="hk-d__src">' + esc(W.source) + ': <a href="' + esc(m.source.url) + '" rel="noopener">' + esc(m.source.label) + '</a></p>' : "") + '</div>' : "") +
      (ev ? '<div class="hk-d__ev"><h3>' + esc(W.evidence) + '</h3>' + ev + '</div>' : "");
  }
  function openReader(from) {
    opener = from || document.activeElement;
    if (!dlg) {
      dlg = document.createElement("dialog");
      dlg.className = "hk-d"; dlg.setAttribute("aria-labelledby", "hk-d-h");
      dlg.innerHTML = '<div class="hk-d__bar"><button type="button" class="hk-d__x" data-hk-leave>' + esc(W.leave) + '</button></div><div class="hk-d__body" data-hk-body></div>' +
        '<p class="hk-d__end"><button type="button" class="btn btn--cta" data-hk-dnext>' + esc(W.next) + ' <span aria-hidden="true">→</span></button> <a class="btn btn--ghost" href="' + W.story[0] + '">' + esc(W.story[1]) + '</a></p>';
      document.body.appendChild(dlg);
      dlg.addEventListener("click", function (e) {
        if (e.target === dlg || e.target.closest("[data-hk-leave]")) dlg.close();
        else if (e.target.closest("[data-hk-dnext]")) { render(cur + 1, false); fill(); dlg.querySelector(".hk-d__body").scrollTop = 0; var h = dlg.querySelector("#hk-d-h"); if (h) { h.tabIndex = -1; h.focus(); } }
      });
      dlg.addEventListener("close", function () {
        var v = dlg.querySelector("video"); if (v) v.pause();
        document.documentElement.classList.remove("hk-lock");
        var b = scene.querySelector("[data-hk-open]"); (b || opener || stops[cur]).focus();
      });
    }
    fill();
    if (!dlg.showModal) { location.href = stops[cur].href; return; }
    document.documentElement.classList.add("hk-lock");
    dlg.showModal();
    dlg.querySelector("[data-hk-leave]").focus();
  }

  // the motion switch, shown only now that it does something
  var sw = root.querySelector("[data-hk-motion]");
  function label() { sw.textContent = motion ? W.motionOn : W.motionOff; sw.setAttribute("aria-pressed", String(motion)); root.classList.toggle("hk--still", !motion); }
  if (sw) {
    sw.hidden = false; label();
    sw.addEventListener("click", function () { motion = !motion; store("cs-hk-motion", motion ? "on" : "off"); label(); if (!motion) scene.classList.remove("is-play"); });
  }

  stops.forEach(function (a, i) {
    a.addEventListener("click", function (e) {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
      e.preventDefault(); render(i, true);
    });
  });
  scene.addEventListener("click", function (e) {
    var o = e.target.closest("[data-hk-open]");
    if (o) { e.preventDefault(); openReader(o); return; }
    if (e.target.closest("[data-hk-next]")) { e.preventDefault(); render(cur + 1, true); var b = scene.querySelector("[data-hk-next]"); if (b) b.focus(); }
  });
  root.classList.add("hk--on"); root.classList.remove("hk--wait");
  render(pick(), true);
  // the "now" line keeps the place's time while the page is open; it changes nothing else
  setInterval(function () { if (document.hidden) return; var n = scene.querySelector("[data-hk-now]"); if (n) n.textContent = nowLine(M[cur]); }, 30000);
  // the strip near the top leads here; arriving by it opens the moment it named
  if (window.HK_I != null && location.hash === "#day") render(window.HK_I, true);
})();
