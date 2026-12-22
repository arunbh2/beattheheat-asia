// Common Shade: /story/ only. Each act's exit holds a plain "Link to Act N" (in the page, so nothing moves when this loads
// and it works without a script). Here a press copies that link instead, so a reader can come back to the same question
// or send it on. It touches nothing else on the page (never the map) and stores nothing.
(function () {
  "use strict";
  document.querySelectorAll('[data-cs-essay="exit"] .cs-essay__copy').forEach(function (b) {
    var say = document.createElement("span"), url = b.href;
    say.className = "cs-essay__copied"; say.setAttribute("role", "status");
    b.setAttribute("role", "button"); b.title = "Copy this link";
    b.addEventListener("click", function (e) {
      if (e.ctrlKey || e.metaKey || e.shiftKey) return;
      e.preventDefault();
      var fail = function () { say.textContent = "Copy this link: " + url; };
      if (!navigator.clipboard || !navigator.clipboard.writeText) return fail();
      navigator.clipboard.writeText(url).then(function () { say.textContent = "Link copied"; }, fail);
    });
    b.addEventListener("keydown", function (e) { if (e.key === " ") { e.preventDefault(); b.click(); } });
    b.parentNode.appendChild(say);
  });
})();
