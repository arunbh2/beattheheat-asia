/* Common Shade: the Save buttons for My Common Shade. tools/build-my.js writes /save.js from my/core.js and this file, so
   the buttons and /my/ read and write cs-my-v1 by one set of rules. The header script loads /save.js only on the pages
   that hold savable items. Buttons are added by script, so without one the pages are as they were.
   - /cities/<id>/: one button in the hero's row of actions;
   - /solutions/ (each option, at the end of its details), /heat-network/ (each organisation), /evidence-map/ (each
     vicious cycle's evidence) and /heat-economy/money/ (each programme, beside "Review this programme");
   - /opportunities/ and /signals/ keep their own Save buttons and stores; after a save there, this adds the same
     "View My Common Shade" link.
   A store this script cannot read (broken, or saved by a newer version) is never overwritten: the button points to /my/. */
(function () {
  "use strict";
  var M = window.CS_MY; if (!M) return;
  var p = location.pathname;
  function read() { try { return M.readStore(localStorage.getItem(M.KEY)); } catch (e) { return null; } }
  function write(s) { try { localStorage.setItem(M.KEY, JSON.stringify({ version: s.version, refs: s.refs, reviewed: s.reviewed, preferences: s.preferences })); return true; } catch (e) { return false; } }
  function msg(after, html) {
    var m = after.parentNode.querySelector(".my-save-msg");
    if (!m) { m = document.createElement("span"); m.className = "my-save-msg"; m.setAttribute("role", "status"); m.style.cssText = "font-size:.875rem;line-height:1.5"; after.parentNode.insertBefore(m, after.nextSibling); }
    m.innerHTML = html;
  }
  var VIEW = 'Saved. <a href="/my/" style="display:inline-block;min-height:24px">View My Common Shade</a>';
  function button(type, id, label, cls) {
    var b = document.createElement("button"); b.type = "button"; b.className = (cls || "fo-btn") + " my-save";
    b.setAttribute("data-my-type", type); b.setAttribute("data-my-id", id);
    var r = read(), on = !!(r && M.has(r.store, type, id));
    b.setAttribute("aria-pressed", on ? "true" : "false");
    b.innerHTML = (on ? "Saved" : "Save") + '<span class="visually-hidden"> ' + String(label || "").replace(/[&<>"]/g, "") + " to My Common Shade</span>";
    return b;
  }
  function row(btn) { var r = document.createElement("p"); r.className = "my-save-row"; r.style.cssText = "display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:12px 0 0"; r.appendChild(btn); return r; }
  function text(el) { return el ? el.textContent.replace(/\s+/g, " ").trim() : ""; }
  document.addEventListener("click", function (e) {
    var b = e.target.closest(".my-save");
    if (b) {
      var type = b.getAttribute("data-my-type"), id = b.getAttribute("data-my-id"), r = read(), hidden = b.querySelector(".visually-hidden");
      if (!r) { msg(b, "This browser is not letting the page save anything."); return; }
      if (r.state === "malformed" || r.state === "unsupported") { msg(b, 'Saved items in this browser need a look first. <a href="/my/">Open My Common Shade</a>'); return; }
      var on = M.has(r.store, type, id);
      if (on) M.remove(r.store, type, id); else M.add(r.store, type, id);
      if (!write(r.store)) { msg(b, "This browser is not letting the page save anything."); return; }
      b.setAttribute("aria-pressed", on ? "false" : "true"); b.firstChild.nodeValue = on ? "Save" : "Saved"; if (hidden) b.appendChild(hidden);
      msg(b, on ? "Removed from My Common Shade." : VIEW);
      return;
    }
    // the pages' own Save buttons (listings and Signals records): after their handler runs, add the same link
    var o = e.target.closest("[data-save], .sg-save");
    if (o) setTimeout(function () { if (o.getAttribute("aria-pressed") === "true") msg(o, VIEW); else { var m = o.parentNode.querySelector(".my-save-msg"); if (m) m.textContent = "Removed."; } }, 0);
  });
  function each(sel, fn) { [].forEach.call(document.querySelectorAll(sel), fn); }
  var city = /^\/cities\/([a-z0-9-]+)\/$/.exec(p);
  if (city && document.querySelector(".dz-hero")) {
    var acts = document.querySelector(".dz-btns"), h1 = document.querySelector("main h1");
    if (acts) acts.appendChild(button("city", city[1], text(h1), "dz-btn"));
  } else if (/^\/solutions\/[a-z0-9_]+\/$/.test(p) && p !== "/solutions/all/") {
    each("details.sol[id]", function (d) { if (!M.validId("solution", d.id)) return; var body = d.querySelector(".sol-body") || d; body.appendChild(row(button("solution", d.id, text(d.querySelector(".sol-h") || d.querySelector("summary"))))); });
  } else if (p === "/heat-network/") {
    each("li[id^='org-']", function (li) { var id = li.id.slice(4); if (!M.validId("org", id)) return; li.appendChild(row(button("org", id, text(li.querySelector("h3, h4, strong, a"))))); });
  } else if (p === "/evidence-map/") {
    each("details[id^='ev-']", function (d) { var id = d.id.slice(3); if (!M.validId("cycle", id)) return; var body = d.querySelector(".evm-body") || d; body.appendChild(row(button("cycle", id, text(d.querySelector("summary"))))); });
  } else if (p === "/heat-economy/money/") {
    each("details[id^='fund-prog-']", function (d) { var id = d.id.slice(5); if (!M.validId("programme", id)) return; var go = d.querySelector(".sol-go"), b = button("programme", id, text(d.querySelector("summary")));
      if (go) { go.appendChild(document.createTextNode(" ")); go.appendChild(b); } else d.appendChild(row(b)); });
  }
})();
