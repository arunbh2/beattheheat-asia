/* Common Shade: the print button on a monthly heat briefing (/signals/<YYYY-MM>/). The page reads and prints in full without it. */
(function () {
  "use strict";
  var b = document.querySelector("[data-sge-print]"); if (!b || !window.print) return;
  b.hidden = false; b.addEventListener("click", function () { window.print(); });
})();
