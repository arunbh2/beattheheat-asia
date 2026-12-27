/* Common Shade: the buttons around my/backup-core.js, on /my/ and on the recovery page at the earlier address. Everything
   happens in this browser: the file is made here and read here, and nothing is sent. */
(function () {
  "use strict";
  var B = window.CS_BACKUP, box = document.querySelector("[data-backup]"); if (!B || !box) return;
  var $ = function (s) { return box.querySelector(s); }, esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;" }[c]; }); };
  var blocked = false, get = function (k) { try { return localStorage.getItem(k); } catch (e) { blocked = true; return null; } };
  var set = function (k, v) { try { if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); return true; } catch (e) { return false; } };
  var st = $("[data-backup-status]"), pv = $("[data-backup-preview]"), plan = null;
  var say = function (t, undo) { st.textContent = t; if (!undo) return; var b = document.createElement("button"); b.type = "button"; b.className = "my-btn my-btn--quiet"; b.textContent = "Undo"; b.onclick = function () { undo(); say("Put back as it was."); told(); }; st.appendChild(document.createTextNode(" ")); st.appendChild(b); };
  var told = function () { listing(); window.dispatchEvent(new CustomEvent("cs-restored")); };
  var day = function () { var d = new Date(), p = function (n) { return (n < 10 ? "0" : "") + n; }; return d.getFullYear() + "-" + p(d.getMonth() + 1) + "-" + p(d.getDate()); };
  function listing() {
    var f = B.found(get), out = $("[data-backup-found]"), go = $("[data-backup-make]"); if (!out) return;
    out.innerHTML = blocked ? "<p>This browser does not let the page read what was saved, for example in a private window, so no file can be made here.</p>" :
      f.length ? "<p>In this browser now:</p><ul class=\"my-list\">" + f.map(function (x) { return "<li>" + esc(x.name) + "</li>"; }).join("") + "</ul>" : "<p>Nothing is saved in this browser at this address.</p>";
    if (go) go.disabled = !f.length; box.setAttribute("data-backup-n", f.length);
  }
  function download() {
    var j = JSON.stringify(B.make(get, day(), location.origin), null, 1), a = document.createElement("a"), u = URL.createObjectURL(new Blob([j], { type: "application/json" }));
    a.href = u; a.download = "common-shade-backup-" + day() + ".json"; document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(u); a.remove(); }, 1000);
    say("The file is in your downloads. It holds what you wrote, so keep it where you keep private files. What is saved here stays as it is.");
  }
  var SAY = { "new": "Not here yet. It will be restored.", same: "Already here, the same.", refused: "Could not be read safely, so it is left out. It is still in your file." };
  function row(r) {
    var t = r.state === "add" ? (r.added === 1 ? "One item is" : r.added + " items are") + " missing here and will be added." : r.state === "differs" ? "" : SAY[r.state];
    if (r.left) t += " " + r.left + " will not fit: ten searches are kept at most.";
    return "<li><strong>" + esc(r.name) + "</strong><br>" + (r.state === "differs" ? "This browser has a different one, which is kept." + "<label class=\"my-check\"><input type=\"checkbox\" data-backup-replace value=\"" + esc(r.key) + "\"> Use the one in the file instead</label>" : esc(t)) + "</li>";
  }
  function preview(text) {
    var r = B.read(text, get); if (!r.ok) { plan = null; pv.hidden = true; say(r.why); return; }
    plan = r; say(""); var act = r.rows.some(function (x) { return x.state === "new" || x.state === "add" || x.state === "differs"; });
    pv.innerHTML = "<p tabindex=\"-1\" class=\"my-backup-head\" data-backup-head><strong>" + (act ? "This is what would change. Nothing has changed yet." : "Nothing in this file is missing here.") + "</strong>" + (r.made ? " Backup made on " + r.made + "." : "") + "</p>" + (r.rows.length ? "<ul class=\"my-list\">" + r.rows.map(row).join("") + "</ul>" : "") +
      (r.unknown ? "<p>" + (r.unknown === 1 ? "One entry was" : r.unknown + " entries were") + " not recognised and will be left out.</p>" : "") +
      "<p class=\"my-acts\">" + (act ? "<button type=\"button\" class=\"my-btn my-btn--go\" data-backup-apply>Restore these</button>" : "") + "<button type=\"button\" class=\"my-btn\" data-backup-cancel>" + (act ? "Cancel" : "Close") + "</button></p>";
    pv.hidden = false; $("[data-backup-head]").focus();
  }
  box.addEventListener("click", function (e) {
    if (e.target.closest("[data-backup-make]")) return download();
    if (e.target.closest("[data-backup-cancel]")) { plan = null; pv.hidden = true; return say("Nothing was changed."); }
    if (!e.target.closest("[data-backup-apply]") || !plan) return;
    var rep = [].map.call(box.querySelectorAll("[data-backup-replace]:checked"), function (i) { return i.value; }), r = B.apply(plan, set, rep); plan = null; pv.hidden = true;
    if (!r.ok) return say("This browser could not store the file, so everything was put back as it was. Its storage may be full or switched off.");
    if (!r.done.length) return say("Nothing was changed."); told(); say("Restored: " + r.done.map(function (x) { return x.name.charAt(0).toLowerCase() + x.name.slice(1); }).join(", ") + ".", r.undo);
  });
  function chosen(input) {
    var f = input && input.files && input.files[0]; if (!f) return; input.value = "";
    if (f.size > 4e6) return say("This file is too large to be a Common Shade backup, so nothing was changed.");
    var r = new FileReader(); r.onerror = function () { say("The file could not be read, so nothing was changed."); }; r.onload = function () { preview(String(r.result)); }; r.readAsText(f);
  }
  box.addEventListener("change", function (e) { if (e.target.matches("[data-backup-open]")) chosen(e.target); });
  listing(); chosen($("[data-backup-open]"));   // a file picked before this script arrived is read now
}());
