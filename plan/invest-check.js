/* Plan a response: "Check a heat investment", an optional section on an action (December 2026).
   - Opens on one question, "What needs to keep working during extreme heat?", then three checks: can people act on a
     warning (alert, received, understood, able to act, service there), who can change the design (being consulted is not
     the same as being able to change it), and will the service hold up (who keeps it working, from which budget, what if
     power, water or staff fail); one question for the action's sector.
   - Answers are a draft until "Review what will be added" and "Add to my plan": only then is plan.investChecks written
     (bth-plan-v1, through window.CS_PLAN). One check per action: [{ leverId, sector, keep, chain {alert, received,
     understood, able, service}, chainNote, design {whose, changed, decides}, hold {who, budget, fail}, on }].
   - The lines each check draws on come from the page (#cs-invest), written at build time from checked sources only
     (tools/build-institutional-heat.js); a target in a project document is never shown as a result.
   - A printable "Heat investment note" lists each check and the documents behind it. No score; nothing about any person
     is asked; nothing is sent anywhere. Every answer is escaped and cut to its limit. */
(function (root) {
  "use strict";
  var LIMIT = 300, STATES = ["record", "assumed", "unknown"], STEPS = ["alert", "received", "understood", "able", "service"], DESIGN = ["whose", "changed", "decides"], HOLD = ["who", "budget", "fail"];
  var ID = /^[A-Za-z0-9_-]{1,80}$/, DATE = /^\d{4}-\d{2}-\d{2}$/;
  var esc = function (t) { return String(t == null ? "" : t).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  var str = function (v) { return typeof v === "string" ? v.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, "").trim().slice(0, LIMIT) : ""; };
  // one check, cleaned: unknown keys dropped, every text cut to its limit, states only from the list
  function clean(c, sectors) {
    if (!c || typeof c !== "object" || Array.isArray(c) || !ID.test(String(c.leverId || ""))) return null;
    var out = { leverId: c.leverId, sector: sectors && sectors.indexOf(c.sector) >= 0 ? c.sector : (typeof c.sector === "string" && ID.test(c.sector) ? c.sector : ""), keep: str(c.keep), chain: {}, chainNote: str(c.chainNote), design: {}, hold: {}, on: DATE.test(String(c.on || "")) ? c.on : "" };
    var ch = c.chain && typeof c.chain === "object" ? c.chain : {}, de = c.design && typeof c.design === "object" ? c.design : {}, ho = c.hold && typeof c.hold === "object" ? c.hold : {};
    STEPS.forEach(function (k) { out.chain[k] = STATES.indexOf(ch[k]) >= 0 ? ch[k] : "unknown"; });
    DESIGN.forEach(function (k) { out.design[k] = str(de[k]); });
    HOLD.forEach(function (k) { out.hold[k] = str(ho[k]); });
    return out;
  }
  function cleanAll(list, sectors) {
    if (!Array.isArray(list)) return [];
    var seen = {}, out = [];
    list.forEach(function (c) { var x = clean(c, sectors); if (x && !seen[x.leverId]) { seen[x.leverId] = 1; out.push(x); } });
    return out;
  }
  // what is still open in a check: described, never scored
  function gaps(c) {
    var g = [];
    if (!c.keep) g.push("what needs to keep working");
    STEPS.forEach(function (k) { if (c.chain[k] !== "record") g.push("chain:" + k); });
    if (!c.design.whose || !c.design.changed) g.push("whose input changed the design");
    if (!c.hold.who || !c.hold.budget) g.push("who keeps it working, and from which budget");
    return g;
  }
  function stepName(D, k) { var s = D.chain.steps.filter(function (x) { return x[0] === k; })[0]; return s ? s[1] : k; }
  function stateName(D, k) { var s = D.chain.states.filter(function (x) { return x[0] === k; })[0]; return s ? s[1] : k; }
  function sectorOf(D, id) { return D.sectors.filter(function (s) { return s.id === id; })[0] || null; }
  // the documents a check draws on, in order, once each
  function sources(D, c) {
    var ks = [].concat(D.chain.lines, D.design.lines, D.hold.lines, (sectorOf(D, c.sector) || { lines: [] }).lines), seen = {}, out = [];
    ks.forEach(function (k) { var l = D.lines[k]; if (l && !seen[k]) { seen[k] = 1; out.push({ k: k, l: l }); } });
    return out;
  }
  // plain text of the note (copy), the same content as the printed sheet
  function noteText(D, checks, title) {
    var w = D.words, L = [w.noteH.toUpperCase(), w.noteLede, ""];
    checks.forEach(function (x) {
      var c = x.c, s = sectorOf(D, c.sector);
      L.push((x.title || c.leverId) + (s ? " (" + s.name + ")" : "") + (x.removed ? " [no longer an action in this plan]" : ""));
      L.push("  " + w.open + " " + (c.keep || "(not set)"));
      L.push("  " + D.chain.h); STEPS.forEach(function (k) { L.push("   - " + stepName(D, k) + ": " + stateName(D, c.chain[k])); }); if (c.chainNote) L.push("   Where it could break: " + c.chainNote);
      L.push("  " + D.design.h); D.design.fields.forEach(function (f) { L.push("   - " + f[1] + " " + (c.design[f[0]] || "(not set)")); });
      L.push("  " + D.hold.h); D.hold.fields.forEach(function (f) { L.push("   - " + f[1] + " " + (c.hold[f[0]] || "(not set)")); });
      if (s) L.push("  " + D.words.sectorH + ": " + s.q);
      var src = sources(D, c); if (src.length) { L.push("  Where these questions come from:"); src.forEach(function (x) { L.push("   - " + (x.l.label ? x.l.label + ": " : "") + x.l.text + " (" + x.l.publisher + ", " + x.l.year + ", " + x.l.url + ")"); }); }
      L.push("");
    });
    L.push(w.targets + " " + w.priv);
    return L.join("\n");
  }
  function noteHTML(D, checks, place) {
    var w = D.words, h = esc;
    return '<h2 id="ic-note-h">' + h(w.noteH) + (place ? ": " + h(place) : "") + "</h2><p>" + h(w.noteLede) + "</p>" + checks.map(function (x) {
      var c = x.c, s = sectorOf(D, c.sector), src = sources(D, c);
      return '<section class="ic-n"><h3>' + h(x.title || c.leverId) + (s ? ' <span class="cp-brief__k">' + h(s.name) + "</span>" : "") + "</h3>" + (x.removed ? '<p class="note">No longer an action in this plan.</p>' : "") +
        "<p><strong>" + h(w.open) + "</strong> " + (c.keep ? h(c.keep) : '<span class="ic-gap">Not set</span>') + "</p>" +
        "<h4>" + h(D.chain.h) + "</h4><ol class=\"ic-chain\">" + STEPS.map(function (k) { return '<li class="ic-st--' + c.chain[k] + '">' + h(stepName(D, k)) + ": <strong>" + h(stateName(D, c.chain[k])) + "</strong></li>"; }).join("") + "</ol>" + (c.chainNote ? "<p>Where it could break: " + h(c.chainNote) + "</p>" : "") +
        "<h4>" + h(D.design.h) + "</h4><dl>" + D.design.fields.map(function (f) { return "<dt>" + h(f[1]) + "</dt><dd" + (c.design[f[0]] ? "" : ' class="ic-gap"') + ">" + h(c.design[f[0]] || "Not set") + "</dd>"; }).join("") + "</dl>" +
        "<h4>" + h(D.hold.h) + "</h4><dl>" + D.hold.fields.map(function (f) { return "<dt>" + h(f[1]) + "</dt><dd" + (c.hold[f[0]] ? "" : ' class="ic-gap"') + ">" + h(c.hold[f[0]] || "Not set") + "</dd>"; }).join("") + "</dl>" +
        (s ? "<p><strong>" + h(w.sectorH) + ":</strong> " + h(s.q) + "</p>" : "") +
        (src.length ? '<h4>Where these questions come from</h4><ul class="ic-src">' + src.map(function (y) { return "<li>" + (y.l.label ? "<strong>" + h(y.l.label) + ".</strong> " : "") + h(y.l.text) + ' <span class="note">' + h(y.l.publisher) + ", " + h(y.l.year) + ". " + h(y.l.qual || "") + ' <a href="' + h(y.l.url) + '">' + h(y.l.title) + "</a></span></li>"; }).join("") + "</ul>" : "") + "</section>";
    }).join("") + '<p class="note">' + h(w.targets) + " " + h(w.priv) + "</p>";
  }
  var CORE = { LIMIT: LIMIT, STEPS: STEPS, STATES: STATES, clean: clean, cleanAll: cleanAll, gaps: gaps, sources: sources, noteText: noteText, noteHTML: noteHTML, esc: esc };
  if (typeof module === "object" && module.exports) { module.exports = CORE; return; }

  /* ---------------- the page ---------------- */
  var doc = root.document, el = doc.getElementById("cs-invest"); if (!el) return;
  var D; try { D = JSON.parse(el.textContent); } catch (e) { return; }
  var P = function () { return root.CS_PLAN; };
  var SECT = D.sectors.map(function (s) { return s.id; });
  var checks = function (p) { var q = p || P().get(); return cleanAll(q.investChecks, SECT); };   // read only: the plan changes only on "Add to my plan" or "Remove"
  var forLever = function (lv) { return checks().filter(function (c) { return c.leverId === lv; })[0] || null; };
  var title = function (lv) { var v = lv && P().lever(lv); return v ? v.title : ""; };
  var drafts = {}, open = {};
  var today = function () { return new Date().toISOString().slice(0, 10); };
  var stEl = function () { return doc.querySelector("[data-pl-status]") || doc.querySelector(".ic-st"); };
  var say = function (t) { var s = stEl(); if (s) s.textContent = t; };

  function fld(lv, path, label, val, hint) { return '<label class="ic-f">' + esc(label) + ' <input type="text" maxlength="' + LIMIT + '" data-ic-f="' + esc(path) + '" data-ic-lv="' + esc(lv) + '" value="' + esc(val) + '"' + (hint ? ' placeholder="' + esc(hint) + '"' : "") + "></label>"; }
  function lineList(ks) { var ls = ks.map(function (k) { return D.lines[k]; }).filter(Boolean); return ls.length ? '<details class="ic-why"><summary>Where this question comes from</summary><ul>' + ls.map(function (l) { return "<li>" + (l.label ? "<strong>" + esc(l.label) + ".</strong> " : "") + esc(l.text) + ' <a href="' + esc(l.url) + '" target="_blank" rel="noopener">' + esc(l.publisher) + ", " + esc(l.year) + '<span class="visually-hidden"> (opens in a new tab)</span></a></li>'; }).join("") + "</ul></details>" : ""; }
  function form(lv) {
    var c = drafts[lv], s = sectorOf(D, c.sector);
    return '<div class="ic-form" data-ic-form="' + esc(lv) + '">' +
      '<p class="plan-step__hint">' + esc(D.words.lede) + "</p>" +
      fld(lv, "keep", D.words.open, c.keep, D.words.keepHint) +
      '<label class="ic-f">Sector <select data-ic-f="sector" data-ic-lv="' + esc(lv) + '"><option value="">Choose a sector</option>' + D.sectors.map(function (x) { return '<option value="' + esc(x.id) + '"' + (c.sector === x.id ? " selected" : "") + ">" + esc(x.name) + "</option>"; }).join("") + "</select></label>" +
      (s ? '<p class="ic-q"><strong>' + esc(D.words.sectorH) + ":</strong> " + esc(s.q) + "</p>" + lineList(s.lines) : "") +
      '<fieldset class="ic-g"><legend>1. ' + esc(D.chain.h) + '</legend><p class="plan-step__hint">' + esc(D.chain.hint) + "</p>" +
      D.chain.steps.map(function (st) { return '<label class="ic-f ic-f--row">' + esc(st[1]) + ' <select data-ic-f="chain.' + st[0] + '" data-ic-lv="' + esc(lv) + '">' + D.chain.states.map(function (o) { return '<option value="' + o[0] + '"' + (c.chain[st[0]] === o[0] ? " selected" : "") + ">" + esc(o[1]) + "</option>"; }).join("") + "</select></label>"; }).join("") +
      fld(lv, "chainNote", D.chain.note, c.chainNote, "") + lineList(D.chain.lines) + "</fieldset>" +
      '<fieldset class="ic-g"><legend>2. ' + esc(D.design.h) + '</legend><p class="plan-step__hint">' + esc(D.design.hint) + "</p>" +
      D.design.fields.map(function (f) { return fld(lv, "design." + f[0], f[1], c.design[f[0]], f[2]); }).join("") + lineList(D.design.lines) + "</fieldset>" +
      '<fieldset class="ic-g"><legend>3. ' + esc(D.hold.h) + '</legend><p class="plan-step__hint">' + esc(D.hold.hint) + "</p>" +
      D.hold.fields.map(function (f) { return fld(lv, "hold." + f[0], f[1], c.hold[f[0]], f[2]); }).join("") + lineList(D.hold.lines) + "</fieldset>" +
      '<div class="ic-review" data-ic-review="' + esc(lv) + '" hidden></div>' +
      '<p class="cp-btns"><button type="button" class="btn btn--sm" data-ic-preview="' + esc(lv) + '">' + esc(D.words.preview) + '</button> <button type="button" class="link" data-ic-cancel="' + esc(lv) + '">Close without adding</button></p></div>';
  }
  function saved(lv, c) {
    var g = gaps(c), s = sectorOf(D, c.sector), rec = STEPS.filter(function (k) { return c.chain[k] === "record"; }).length;
    return '<div class="ic-saved"><p><strong>' + esc(D.words.open) + "</strong> " + esc(c.keep || "Not set") + (s ? ' <span class="cp-tag">' + esc(s.name) + "</span>" : "") + "</p>" +
      "<p>" + esc(D.chain.h) + " " + rec + " of " + STEPS.length + " steps shown by a record. " + (c.hold.who ? "Kept working by: " + esc(c.hold.who) + "." : "No one named yet to keep it working.") + "</p>" +
      (g.length ? '<p class="plan-row__warn">Still open: ' + esc(g.filter(function (x) { return x.indexOf("chain:") !== 0; }).concat(g.some(function (x) { return x.indexOf("chain:") === 0; }) ? ["warning steps not shown by a record"] : []).join("; ")) + ".</p>" : "") +
      '<p><a href="/plan/investment/?action=' + encodeURIComponent(lv) + '">Assess this investment further</a> (who can benefit, comparing options, warnings, indicators)</p>' +
      '<p class="cp-btns"><button type="button" class="link" data-ic-edit="' + esc(lv) + '">Edit this check</button> <button type="button" class="link" data-ic-remove="' + esc(lv) + '">Remove this check<span class="visually-hidden">: ' + esc(title(lv)) + "</span></button></p></div>";
  }

  var H = root.CS_PLAN_HOOKS = root.CS_PLAN_HOOKS || {};
  var prev = { rowExtra: H.rowExtra, textExtra: H.textExtra, printExtra: H.printExtra, summaryExtra: H.summaryExtra, leverRemoved: H.leverRemoved, boot: H.boot, actionTag: H.actionTag };
  var call = function (n, a) { var f = prev[n]; try { return typeof f === "function" ? f.apply(null, a) : null; } catch (e) { return null; } };
  H.actionTag = function (lv) { return (call("actionTag", [lv]) || "") + (forLever(lv) ? ' <span class="cp-tag">Heat investment checked</span>' : ""); };
  H.rowExtra = function (lv) {
    var before = call("rowExtra", [lv]) || "", c = forLever(lv), isOpen = !!drafts[lv];
    return before + '<details class="ic plan-row__wide" data-ic-lv="' + esc(lv) + '"' + (isOpen || open[lv] ? " open" : "") + '><summary>' + esc(D.words.h) + ' <span>' + (c ? "Checked" : "Optional") + "</span></summary>" +
      (isOpen ? form(lv) : c ? saved(lv, c) : '<p class="plan-step__hint">' + esc(D.words.lede) + '</p><p><button type="button" class="btn btn--sm" data-ic-start="' + esc(lv) + '">' + esc(D.words.h) + '<span class="visually-hidden">: ' + esc(title(lv)) + "</span></button></p>") + "</details>";
  };
  H.textExtra = function (lv) { var a = call("textExtra", [lv]) || [], c = forLever(lv); if (!c) return a; var L = ["   " + D.words.h + ":", "     " + D.words.open + " " + (c.keep || "(not set)")]; STEPS.forEach(function (k) { L.push("     " + stepName(D, k) + ": " + stateName(D, c.chain[k])); }); L.push("     Who keeps it working: " + (c.hold.who || "(not set)") + "; budget: " + (c.hold.budget || "(not set)")); L.push("     Whose input changed the design: " + (c.design.whose || "(not set)")); return a.concat(L); };
  H.printExtra = function (h) {
    var before = call("printExtra", [h]) || "", cs = checks(); if (!cs.length) return before;
    return before + "<h2>" + h(D.words.h) + "</h2><table><thead><tr><th>Action</th><th>What needs to keep working</th><th>Warning steps shown by a record</th><th>Whose input changed it</th><th>Who keeps it working</th></tr></thead><tbody>" +
      cs.map(function (c) { var rec = STEPS.filter(function (k) { return c.chain[k] === "record"; }).length; return "<tr><td>" + h(title(c.leverId) || c.leverId) + "</td><td>" + h(c.keep || "Not set") + "</td><td>" + rec + " of " + STEPS.length + '</td><td class="' + (c.design.whose ? "" : "gap") + '">' + h(c.design.whose || "Not set") + '</td><td class="' + (c.hold.who ? "" : "gap") + '">' + h(c.hold.who || "Not set") + (c.hold.budget ? "<br>" + h(c.hold.budget) : "") + "</td></tr>"; }).join("") +
      '</tbody></table><p class="note">' + h(D.words.targets) + "</p>";
  };
  H.summaryExtra = function () { var b = call("summaryExtra", []) || "", n = checks().length; return b + (n ? '<p><button type="button" class="btn btn--sm" data-ic-note>Prepare a heat investment note</button></p>' : ""); };
  // removing an action keeps its check, now without an action, and offers to remove it too
  H.leverRemoved = function (lv) { call("leverRemoved", [lv]); if (!forLever(lv)) return; delete drafts[lv]; var s = stEl(); if (s) s.innerHTML = "The heat investment check for that action is kept in the note. <button type=\"button\" class=\"link\" data-ic-remove=\"" + esc(lv) + "\">Remove it too</button>"; };

  function draftOf(lv) { var c = forLever(lv); return clean(c ? JSON.parse(JSON.stringify(c)) : { leverId: lv }, SECT); }
  function redraw(lv) {
    P().render(); var d = doc.querySelector('details.ic[data-ic-lv="' + lv + '"]'); if (d) d.open = true;
  }
  function setPath(o, p, v) { var parts = p.split("."); if (parts.length === 1) o[p] = v; else o[parts[0]][parts[1]] = v; }
  doc.addEventListener("input", function (e) { var t = e.target, p = t && t.getAttribute && t.getAttribute("data-ic-f"), lv = p && t.getAttribute("data-ic-lv"); if (!p || !drafts[lv]) return; setPath(drafts[lv], p, String(t.value).slice(0, LIMIT)); });
  doc.addEventListener("change", function (e) {
    var t = e.target, p = t && t.getAttribute && t.getAttribute("data-ic-f"), lv = p && t.getAttribute("data-ic-lv"); if (!p || !drafts[lv]) return;
    setPath(drafts[lv], p, String(t.value).slice(0, LIMIT)); drafts[lv] = clean(drafts[lv], SECT);
    if (p === "sector") { redraw(lv); var f = doc.querySelector('[data-ic-f="sector"][data-ic-lv="' + lv + '"]'); if (f) f.focus(); }
  });
  doc.addEventListener("toggle", function (e) { var d = e.target; if (d && d.classList && d.classList.contains("ic")) open[d.getAttribute("data-ic-lv")] = d.open; }, true);
  doc.addEventListener("click", function (e) {
    var t = e.target.closest && e.target.closest("[data-ic-start],[data-ic-edit],[data-ic-cancel],[data-ic-preview],[data-ic-add],[data-ic-remove],[data-ic-note],[data-ic-print],[data-ic-copy],[data-ic-close]"); if (!t) return;
    var lv;
    if ((lv = t.getAttribute("data-ic-start") || t.getAttribute("data-ic-edit"))) { if (!P().lever(lv)) return; drafts[lv] = draftOf(lv); redraw(lv); var k = doc.querySelector('[data-ic-f="keep"][data-ic-lv="' + lv + '"]'); if (k) k.focus(); return; }
    if ((lv = t.getAttribute("data-ic-cancel"))) { delete drafts[lv]; redraw(lv); say("Nothing changed."); return; }
    if ((lv = t.getAttribute("data-ic-preview"))) {
      var c = clean(drafts[lv], SECT), box = doc.querySelector('[data-ic-review="' + lv + '"]'); if (!c || !box) return;
      var had = forLever(lv);
      box.innerHTML = '<p class="cp-how__h">' + esc(D.words.preview) + "</p><p>" + (had ? "This replaces the check already saved for this action." : "This adds a check to this action.") + " Nothing else in the plan changes: who leads, who pays and when stay as they are.</p>" +
        '<div class="ic-prev">' + noteHTML(D, [{ c: c, title: title(lv) }], "").replace(/<h2[^>]*>[\s\S]*?<\/h2><p>[\s\S]*?<\/p>/, "") + "</div>" +
        '<p class="cp-btns"><button type="button" class="btn btn--sm" data-ic-add="' + esc(lv) + '">' + esc(D.words.add) + "</button></p>";
      box.hidden = false; box.setAttribute("tabindex", "-1"); box.focus(); return;
    }
    if ((lv = t.getAttribute("data-ic-add"))) {
      var x = clean(drafts[lv], SECT); if (!x || !P().lever(lv)) return; x.on = today();
      var p = P().get(); p.investChecks = checks(p).filter(function (c) { return c.leverId !== lv; }).concat([x]);
      P().set(p); P().save(); delete drafts[lv]; open[lv] = true; redraw(lv); say("Heat investment check added to “" + title(lv) + "”. Nothing else in the plan changed."); return;
    }
    if ((lv = t.getAttribute("data-ic-remove"))) { var q = P().get(); q.investChecks = checks(q).filter(function (c) { return c.leverId !== lv; }); if (!q.investChecks.length) delete q.investChecks; P().set(q); P().save(); delete drafts[lv]; P().render(); say("Heat investment check removed. Nothing else in the plan changed."); return; }
    var nb = doc.getElementById("invest-note"); if (!nb) return;
    if (t.hasAttribute("data-ic-note")) {
      var pl = P().get(), list = checks(pl).map(function (c) { return { c: c, title: title(c.leverId), removed: pl.levers.indexOf(c.leverId) < 0 }; });
      nb.innerHTML = '<div class="cp-brief__sheet">' + noteHTML(D, list, (pl.place || "").slice(0, 120)) + '</div><p class="cp-btns"><button type="button" class="btn btn--sm" data-ic-print>Print or save PDF</button> <button type="button" class="btn btn--sm btn--ghost" data-ic-copy>Copy as text</button> <button type="button" class="link" data-ic-close>Close</button></p><p class="cp-brief__st ic-st" role="status" aria-live="polite"></p>';
      nb.hidden = false; nb.focus(); return;
    }
    var st = nb.querySelector(".cp-brief__st");
    if (t.hasAttribute("data-ic-close")) { nb.hidden = true; return; }
    if (t.hasAttribute("data-ic-copy")) {
      var pl2 = P().get(), txt = noteText(D, checks(pl2).map(function (c) { return { c: c, title: title(c.leverId), removed: pl2.levers.indexOf(c.leverId) < 0 }; }));
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function () { if (st) st.textContent = "Heat investment note copied."; }, function () { if (st) st.textContent = "Could not copy. Use “Print or save PDF” instead."; });
      else if (st) st.textContent = "Could not copy. Use “Print or save PDF” instead.";
      return;
    }
    if (t.hasAttribute("data-ic-print")) {
      var sheet = nb.querySelector(".cp-brief__sheet"), wrap = doc.createElement("div"); wrap.id = "cp-print"; wrap.innerHTML = sheet.innerHTML; doc.body.appendChild(wrap);
      var r = doc.documentElement; r.classList.add("cp-printing");
      var done = function () { r.classList.remove("cp-printing"); wrap.remove(); root.removeEventListener("afterprint", done); };
      root.addEventListener("afterprint", done); root.print();
    }
  });
  function start() { if (!P()) return; P().render(); }
  H.boot = function () { call("boot", []); start(); };
  if (root.CS_PLAN_BOOTED) start();
  root.CS_INVEST_CHECK = CORE;
}(typeof window !== "undefined" ? window : this));
