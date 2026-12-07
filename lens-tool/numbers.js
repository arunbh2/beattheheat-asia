// Common Shade: "In numbers, for your country" on the newest pages (tools/build-page-follow.js). Every country's figures
// are in the page, so without JavaScript they are all listed; with it, one country shows at a time, chosen from an
// alphabetical list and kept in the address (?country=). Nothing is sent anywhere, and countries are never set side by side.
(function () {
  "use strict";
  const form = document.querySelector("[data-num]"); if (!form) return;
  const cards = Array.prototype.slice.call(document.querySelectorAll("[data-country]")), empty = document.querySelector("[data-num-empty]");
  const sel = form.country, slugs = cards.map(c => c.getAttribute("data-country"));
  function show(v) {
    cards.forEach(c => { c.hidden = c.getAttribute("data-country") !== v; });
    if (empty) empty.hidden = !!v;
  }
  function write(v) {
    const p = new URLSearchParams(location.search);
    if (v) p.set("country", v); else p.delete("country");
    const s = p.toString();
    try { history.replaceState(null, "", location.pathname + (s ? "?" + s : "") + "#in-numbers"); } catch (e) { /* the figures still show */ }
  }
  const start = new URLSearchParams(location.search).get("country");
  if (slugs.indexOf(start) >= 0) sel.value = start;
  sel.addEventListener("change", () => { const v = slugs.indexOf(sel.value) >= 0 ? sel.value : ""; write(v); show(v); });
  form.addEventListener("submit", e => e.preventDefault());
  form.hidden = false;
  const nj = document.querySelector("[data-num-nojs]"); if (nj) nj.remove();
  show(sel.value);
})();
