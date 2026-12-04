// Common Shade: refreshes the heat warnings on /sources/open-data/ from /data/live/wmo-warnings.json (same site, written
// every six hours by .github/workflows/open-data.yml). Without JavaScript, or if the file cannot be read, the copy from
// the last build stays as it is.
(function () {
  "use strict";
  var box = document.querySelector("[data-od-warnings]");
  if (!box || !window.fetch) return;
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  var M = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  var day = function (iso) { var d = new Date(iso); return isNaN(d) ? "" : d.getUTCDate() + " " + M[d.getUTCMonth()] + " " + d.getUTCFullYear(); };
  fetch("/data/live/wmo-warnings.json", { cache: "no-cache" }).then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (D) {
    if (!D || !D.data || !D._meta) return;
    var now = new Date().toISOString().replace("T", " ").slice(0, 19);
    D.data = D.data.filter(function (w) { return !w.expires || w.expires > now; });   // a warning past its expiry is never shown as in force
    var list = D.data.length ? "<ul class=\"he-list\">" + D.data.map(function (w) { return "<li><b>" + esc(w.country) + "</b>: " + esc(w.headline || w.event) + (w.area ? " (" + esc(w.area) + ")" : "") + "; until " + esc(w.expires || "not stated") + "</li>"; }).join("") + "</ul>"
      : "<p>No heat warning from a service in the region was in force in the register at the last check.</p>";
    var svc = (D.services || []).length ? D.services.map(function (s) { return esc(s.country) + " (" + esc(s.service) + ")"; }).join(", ") : "none";
    box.innerHTML = list + "<p class=\"hx-src\">Services in the region with any warning in the register at the last check: " + svc + ". Content last changed " + esc(day(D._meta.fetched_at)) + (D._meta.stale ? ". The last fetch failed; this is the earlier copy" : "") + ".</p>";
  }).catch(function () { /* keep the built copy */ });
})();
