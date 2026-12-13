/* The city dossier's rail: marks the section being read (IntersectionObserver) and, on the phone bar of pills, keeps
   the marked link in view. Without JavaScript the rail is a plain list of links. */
(function () {
  "use strict";
  var rail = document.querySelector(".dz-rail");
  if (!rail) return;
  // the rail sits just under the site's sticky header, whatever its height on this screen
  function top() { var h = document.querySelector(".csn"); if (h) document.documentElement.style.setProperty("--dz-top", Math.round(h.getBoundingClientRect().height + (parseFloat(getComputedStyle(h).top) || 0)) + "px"); }
  top(); addEventListener("resize", top); addEventListener("load", top);
  // on a phone the list is a disclosure: choosing a section closes it so the section is in view
  var box = rail.parentNode && rail.parentNode.tagName === "DETAILS" ? rail.parentNode : null;
  if (box) rail.addEventListener("click", function (e) { if (e.target.closest("a") && !matchMedia("(min-width:1024px)").matches) box.open = false; });
  if (!("IntersectionObserver" in window)) return;
  var links = Array.prototype.slice.call(rail.querySelectorAll("a[href^='#']")), map = {}, seen = {};
  links.forEach(function (a) { var t = document.getElementById(a.getAttribute("href").slice(1)); if (t) map[t.id] = a; });
  function mark(id) {
    links.forEach(function (a) { a.removeAttribute("aria-current"); });
    var a = map[id]; if (!a) return;
    a.setAttribute("aria-current", "true");
    if (rail.scrollWidth > rail.clientWidth + 4) {
      var left = a.offsetLeft - 16;
      if (left < rail.scrollLeft || a.offsetLeft + a.offsetWidth > rail.scrollLeft + rail.clientWidth) rail.scrollLeft = left;
    }
  }
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) { seen[e.target.id] = e.isIntersecting; });
    // the last section in the reading band is the one being read: an earlier one may still show its tail
    for (var i = links.length - 1; i >= 0; i--) { var id = links[i].getAttribute("href").slice(1); if (seen[id]) { mark(id); return; } }
  }, { rootMargin: "-" + ((parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--dz-top")) || 64) + 16) + "px 0px -55% 0px" });
  Object.keys(map).forEach(function (id) { io.observe(document.getElementById(id)); });
})();
