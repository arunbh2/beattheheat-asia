/* Common Shade: refreshes "Heat and El Niño in the news" on a city page (words: tools/city-news-text.js). The page
   already shows the copy saved at build time; when a reader nears the section, this asks raw.githubusercontent.com for
   the latest file (feeds/cities/<id>.json, refreshed every six hours), then the copy on the site, and keeps the saved
   copy with a note if neither answers. Titles are shown as published, never translated. */
(function () {
  "use strict";
  var box = document.querySelector("[data-city-news]"), W = window.CN_WORDS;
  if (!box || !W || !window.fetch) return;
  var id = box.getAttribute("data-city-news"), list = box.querySelector("[data-cn-list]"), status = box.querySelector("[data-cn-status]");
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  var day = function (iso) { var t = Date.parse(iso); return isFinite(t) ? new Date(t).toISOString().slice(0, 10) : "unknown"; };
  var name = (box.querySelector("h2").textContent.split(": ").pop() || "").trim();
  var tail = " " + esc(W.every) + ' <a href="/news/">' + esc(W.all) + "</a>.";
  var saved = (status.textContent.match(/\d{4}-\d{2}-\d{2}|unknown/) || ["unknown"])[0];
  function get(u) { return fetch(u, { cache: "no-cache" }).then(function (r) { if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); }); }
  function show(f) {
    var items = (f.items || []).slice(0, W.SHOW);
    list.innerHTML = items.length ? '<ul class="sol-ul">' + items.map(function (x) {
      var other = x.lang && x.lang !== "English", tag = other && W.LANG[x.lang] ? ' lang="' + esc(W.LANG[x.lang]) + '"' : "";
      return '<li><a href="' + esc(x.url) + '" rel="noopener"' + tag + ">" + esc(x.title) + '</a> <span class="src">' + esc([x.domain, day(x.date), other ? x.lang : ""].filter(Boolean).join(" · ")) + "</span></li>";
    }).join("") + "</ul>" : "<p>" + esc(W.empty.replace("{city}", name)) + "</p>";
    status.innerHTML = esc(W.updated.replace("{date}", day(f.updated))) + tail;
  }
  function refresh() {
    get(W.RAW + id + ".json").catch(function () { return get("/feeds/cities/" + id + ".json"); })
      .then(function (f) { if (!f || !Array.isArray(f.items)) throw new Error("empty"); show(f); })
      .catch(function () { status.innerHTML = esc(W.failed.replace("{date}", saved)) + tail; });
  }
  // ask only when the reader nears the section, to spare data on slow connections
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (es) { if (es.some(function (e) { return e.isIntersecting; })) { io.disconnect(); refresh(); } }, { rootMargin: "400px" });
    io.observe(box);
  } else refresh();
})();
