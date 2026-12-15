/* Common Shade: "Same afternoon, different work" on /wet-bulb-wall/ (tools/build-field-check.js). Two controls pick a
   cell of the table already on the page; a combination the source does not give stays absent and is never filled in.
   Without JavaScript the table shows every cell. */
(function () {
  "use strict";
  var box = document.querySelector("[data-fc-same]"); if (!box) return;
  var out = box.querySelector("[data-fc-same-out]"), sec = box.closest("section");
  function show() {
    var a = (box.querySelector("input[name=fc-act]:checked") || {}).value, s = (box.querySelector("input[name=fc-sun]:checked") || {}).value;
    var key = a + "-" + s, cells = sec.querySelectorAll("[data-cell]");
    for (var i = 0; i < cells.length; i++) cells[i].classList.toggle("is-on", cells[i].getAttribute("data-cell") === key);
    var c = sec.querySelector("[data-cell=\"" + key + "\"]");
    out.textContent = c ? c.textContent : "";
  }
  box.addEventListener("change", show); show();
}());
