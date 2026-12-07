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
// "In short" at the opening of the same pages: the copy button is made here, so without JavaScript it never shows; it says
// "Copied" only once the clipboard confirms, otherwise it asks the reader to select the text. Nothing is posted for the reader.
(function () {
  "use strict";
  const box = document.querySelector("[data-pf-copy]"); if (!box) return;
  const said = document.querySelector("[data-pf-said]");
  const btn = document.createElement("button");
  btn.type = "button"; btn.className = "btn btn--ghost"; btn.textContent = box.getAttribute("data-label");
  box.insertBefore(btn, box.firstChild);
  function tell(t) { if (said) said.textContent = t; }
  btn.addEventListener("click", function () {
    const text = box.getAttribute("data-pf-copy");
    tell("");
    if (!navigator.clipboard || !navigator.clipboard.writeText) { tell(box.getAttribute("data-no")); return; }
    navigator.clipboard.writeText(text).then(function () { tell(box.getAttribute("data-ok")); }, function () { tell(box.getAttribute("data-no")); });
  });
})();
