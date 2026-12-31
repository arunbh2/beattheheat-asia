/* Common Shade: /for-ai/. Reveals the copy buttons (hidden without JavaScript, so there is never a dead button) and copies
   the text each one names. Nothing is sent anywhere. */
(function () {
  "use strict";
  Array.prototype.forEach.call(document.querySelectorAll("[data-fa-copy]"), function (btn) {
    var id = btn.getAttribute("data-fa-copy") || "fa-msg", msg = document.getElementById(id);
    var out = document.querySelector('[data-fa-out="' + id + '"]') || document.querySelector(".fa-copied");
    if (!msg) return;
    btn.hidden = false;
    function done(ok) { if (out) out.textContent = ok ? "Copied." : "Select the text above and copy it."; setTimeout(function () { if (out) out.textContent = ""; }, 2600); }
    btn.addEventListener("click", function () {
      var text = msg.textContent.trim();
      (window.CSCopy ? CSCopy(text) : Promise.reject()).then(function () { done(true); }, function () { done(false); });
    });
  });
})();
