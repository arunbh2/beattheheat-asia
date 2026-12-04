// Common Shade: the country filter on /paying-when-heat-strikes/insurance/city-records/. Without JavaScript every row shows.
(function () {
  "use strict";
  var sel = document.querySelector("[data-cr-filter]"), out = document.querySelector("[data-cr-count]");
  if (!sel) return;
  var rows = Array.prototype.slice.call(document.querySelectorAll("tr[data-country]"));
  sel.addEventListener("change", function () {
    var n = 0;
    rows.forEach(function (r) { var on = !sel.value || r.getAttribute("data-country") === sel.value; r.hidden = !on; if (on) n++; });
    if (out) out.textContent = n + (n === 1 ? " city shown" : " cities shown");
  });
})();
