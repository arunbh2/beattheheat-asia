/* What is changing for you? (/what-is-changing/). Rules and results: core.js (window.CS_WIC). This script draws the
   steps. Everything a person enters is one variable in this page: it is never stored, sent, logged or put in an address,
   and it is dropped on Clear, on leaving and before the page can be brought back. What they write is only ever set as
   text. Without this script the read-aloud guide on the page does the same job. */
(function () {
  "use strict";
  var C = window.CS_WIC, root = document.getElementById("wic"), src = document.getElementById("wic-data"); if (!C || !root || !src) return;
  var D = JSON.parse(src.textContent), R = D.rules, W = D.ui, app = document.getElementById("wic-app"), panel = document.getElementById("wic-panel"), nav = document.getElementById("wic-steps"), say = document.getElementById("wic-status"), paper = document.getElementById("wic-paper"), start = document.getElementById("wic-start");
  var S = null, step = 0, tab = "", past = [], stage = "", open = {}, draft = {}, onlyQ = false;

  // ---- small helpers: every word goes in as text ----
  function el(t, a) { var e = document.createElement(t), k; for (k in a || {}) { if (k === "on") Object.keys(a.on).forEach(function (n) { e.addEventListener(n, a.on[n]); }); else if (k === "text") e.textContent = a.text; else if (a[k] === true) e.setAttribute(k, ""); else if (a[k] !== false && a[k] != null) e.setAttribute(k, a[k]); } for (var i = 2; i < arguments.length; i++) add(e, arguments[i]); return e; }
  function add(e, c) { if (c == null || c === false || c === "") return; if (Array.isArray(c)) c.forEach(function (x) { add(e, x); }); else e.appendChild(typeof c === "string" ? document.createTextNode(c) : c); }
  function btn(key, label, fn, cls, more) { return el("button", Object.assign({ type: "button", "class": "wic-btn" + (cls ? " " + cls : ""), "data-k": key, on: { click: fn } }, more || {}), label); }
  function link(u, t) { return el("a", { href: u, target: "_blank", rel: "noopener noreferrer", referrerpolicy: "no-referrer" }, t, el("span", { "class": "visually-hidden" }, " (opens in a new tab)")); }
  function fold(key, label) { var d = el("details", { "class": "wic-fold", on: { toggle: function () { open[key] = d.open; } } }, el("summary", { "data-k": "f-" + key, on: { click: function () { open[key] = !d.open; } } }, label), Array.prototype.slice.call(arguments, 2)); if (open[key]) d.open = true; return d; }
  // the evidence is already on the page, under "What this rests on": a copy of that line, never a second version of it
  function evidence(k) { var li = document.querySelector('#evidence [data-ev="' + k + '"]'); if (!li) return null; li = li.cloneNode(true); li.removeAttribute("data-ev"); return li; }
  function tell(t) { say.textContent = ""; say.textContent = t; }

  function go(next, msg) { if (next === S) return; past.push(S); if (past.length > 30) past.shift(); S = next; draw(); if (msg) tell(msg); }
  function to(n) { step = n; draw(); var h = panel.querySelector("h2"); if (h) { h.setAttribute("tabindex", "-1"); h.focus({ preventScroll: true }); } if (app.getBoundingClientRect().top < 0) app.scrollIntoView(); }
  // typing changes the state without redrawing the step, so the cursor stays put and the next press on a button counts
  function field(key, label, hint, rows) {
    var id = "wic-" + key, v = C.NOTES.indexOf(key) >= 0 ? S.notes[key] || "" : S[key] || "", first = true;
    var t = el(rows ? "textarea" : "input", { id: id, "data-k": id, autocomplete: "off", maxlength: 600, rows: rows || null, type: rows ? null : "text", "aria-describedby": hint ? id + "-h" : null, on: { input: function () { if (first) { past.push(S); first = false; } S = C.note(S, key, t.value); document.getElementById("wic-undo").hidden = false; var pre = document.getElementById("wic-pre"); if (pre) sheet(pre, C.view(R, S), false); } } });
    t.value = v; return el("div", { "class": "wic-field" }, el("label", { "for": id }, label), hint && el("p", { id: id + "-h", "class": "wic-hint" }, hint), t);
  }
  function chips(name, list, on, press, single) {
    return el("div", { "class": "wic-chips" }, list.map(function (o) { return el("button", { type: "button", "class": "wic-chip", "data-k": name + "-" + o[0], "aria-pressed": on(o[0]) ? "true" : "false", on: { click: function () { press(o[0]); } } }, o[1]); }));
  }
  function ask(q) { var d = R.Q[q]; return el("div", { role: "group", "aria-labelledby": "q-" + q, "class": "wic-q" }, el("p", { id: "q-" + q, "class": "wic-ask" }, d.q), chips(q, d.o, function (o) { return (S.ans[q] || []).indexOf(o) >= 0; }, function (o) { go(C.answer(R, S, q, o)); })); }
  function head(t, p) { return [el("h2", {}, t), p && el("p", {}, p)]; }
  function moves() { return el("div", { "class": "wic-moves" }, step > 0 && btn("back", W.back, function () { to(step - 1); }), step < 4 && btn("next", W.next, function () { if (!S.concerns.length) { tell(W.empty); return; } to(S.mode === "direct" && step === 0 ? 4 : step + 1); }, "wic-btn--go")); }
  function name(id) { return R.CONCERNS.filter(function (c) { return c.id === id; })[0].label; }

  // ---- the five steps ----
  var draws = [
    function () {
      return [head(S.mode === "direct" ? W.directH : W.seeH, W.seeP), chips("c", R.CONCERNS.map(function (c) { return [c.id, c.label]; }), function (c) { return S.concerns.indexOf(c) >= 0; }, function (c) { go(C.toggle(R, S, c)); }),
        S.concerns.length > 1 && el("div", { role: "group", "aria-labelledby": "q-close", "class": "wic-q" }, el("p", { id: "q-close", "class": "wic-ask" }, W.closest), chips("close", S.concerns.map(function (c) { return [c, name(c)]; }), function (c) { return S.closest === c; }, function (c) { go(C.closest(R, S, c)); })),
        !S.sealed && field("own", W.own, W.ownP, 2)];
    },
    function () {
      var near = R.CONCERNS.filter(function (c) { return c.id === S.closest; })[0];
      return [head(W.whenH, W.whenP), near && near.qs.map(ask), S.concerns.filter(function (c) { return c !== S.closest; }).map(function (c) { var qs = R.CONCERNS.filter(function (x) { return x.id === c; })[0].qs.filter(function (q) { return near.qs.indexOf(q) < 0; }); return qs.length ? fold("also-" + c, W.also + ": " + name(c), qs.map(ask)) : null; }),
        fold("when", W.more, ask("pattern"), ask("when"), !S.sealed && field("before", W.before, "", 2))];
    },
    function () {
      return [head(W.doH, W.doP), !S.sealed && field("helps", W.helps, "", 2), ask("took"), (R.CONCERNS.filter(function (c) { return c.id === S.closest; })[0] || { qs: [] }).qs.indexOf("carries") < 0 && ask("carries"), ask("limits"), !S.sealed && field("protect", W.protect, "", 2), !S.sealed && field("better", W.better, "", 2),
        !S.sealed && S.mode === "together" && field("other", W.other, W.otherP, 2), !S.sealed && fold("cost", W.costH, costs())];
    },
    function () {
      var v = C.view(R, S), any = v.links.length;
      return [head(W.meanH, W.meanP), told(v), v.urgent && urgent(), el("h2", {}, W.linkH), any ? el("p", {}, W.linkP) : el("p", {}, v.aside ? W.askElse : W.nolinks), v.now.map(card),
        v.apart.length ? el("ul", { "class": "wic-apart" }, v.apart.map(function (t) { return el("li", {}, t); })) : null,
        el("div", { "class": "wic-moves" }, v.pages > 1 && btn("others", W.others + " (" + (v.links.length - v.now.length) + ")", function () { var n = C.copy(S); n.page = (v.page + 1) % v.pages; go(n); }), v.aside > 0 && btn("bring", W.bring + " (" + v.aside + " " + W.aside + ")", function () { go(C.restore(R, S)); }), !any && v.aside > 0 && btn("chg", W.change, function () { to(1); })),
        el("h2", {}, W.checkH), checks(v), !S.sealed && field("myq", W.myq, W.myqP, 2)];
    },
    function () {
      var v = C.view(R, S), t = tab || (S.mode === "direct" ? "options" : "check");
      return [head(W.nextH, W.nextP), v.urgent && urgent(), el("div", { "class": "wic-tabs", role: "group", "aria-label": W.nextH }, W.tabs.map(function (x) { return btn("tab-" + x[0], x[1], function () { tab = x[0]; draw(); }, "", { "aria-pressed": t === x[0] ? "true" : "false" }); })),
        el("div", { "class": "wic-tab", id: "wic-tab" }, t === "check" ? [question(v), checks(v, v.askId || "own"), land()] : t === "options" ? options(v) : t === "help" ? help(v) : finish(v))];
    }
  ];
  function urgent() { return el("p", { "class": "cs-note cs-note--watch" }, el("a", { href: "#urgent" }, D.urgentLink)); }
  function told(v) { return el("ul", { "class": "wic-told" }, v.told.map(function (t) { var id = "l-" + t.id; return el("li", {}, el("label", {}, (function () { var b = el("input", { type: "checkbox", "data-k": id, on: { change: function () { go(C.line(S, t.id, b.checked)); } } }); b.checked = t.on; return b; })(), el("span", {}, el("b", {}, W.kindsOf[t.kind]), " ", t.kind === "unknown" ? t.text.replace(/^Not known: /, "") : t.text))); })); }
  function card(l) {
    return el("article", { "class": "cs-card wic-link", "data-link": l.id }, el("p", { "class": "wic-tag" }, l.disputed ? W.disputed : W.possible), el("h3", {}, l.disputed ? l.check[0] : l.might), !l.disputed && el("p", {}, W.alt + ": " + l.alt.charAt(0).toLowerCase() + l.alt.slice(1)),
      fold("why-" + l.id, W.why, el("p", {}, W.whyP + ": " + l.why.join(" ")), l.ev.length ? el("ul", { "class": "wic-ev" }, l.ev.map(evidence)) : el("p", {}, W.noev)),
      fold("fit-" + l.id, W.fit, el("p", {}, l.fit)),
      el("div", { "class": "wic-chips", role: "group", "aria-label": l.might }, W.verdicts.map(function (x) { return el("button", { type: "button", "class": "wic-chip", "data-k": "v-" + l.id + "-" + x[0], "aria-pressed": l.verdict === x[0] ? "true" : "false", on: { click: function () { go(C.verdict(R, S, l.id, x[0]), W.after[x[0]]); if (x[0] === "other") { var m = document.getElementById("wic-myq"); if (m) m.focus(); } } } }, x[1]); })));
  }
  function checks(v, but) { var a = v.links.slice(0, 4).filter(function (l) { return l.id !== but; }); return a.length ? el("ul", { "class": "wic-checks" }, a.map(function (l) { return el("li", { "data-check": l.id }, el("p", { "class": "wic-ask" }, l.check[0]), el("p", { "class": "wic-hint" }, W.who + ": " + l.check[1].charAt(0).toLowerCase() + l.check[1].slice(1) + "."), btn("ck-" + l.id, W.add, function () { go(C.check(R, S, l.id)); }, "", { "aria-pressed": S.checks.indexOf(l.id) >= 0 ? "true" : "false" })); })) : v.suggested && !but ? el("p", { "class": "wic-ask" }, v.suggested) : null; }
  function question(v) { return v.question ? el("div", { "class": "cs-panel wic-mine" }, el("p", { "class": "wic-tag" }, v.mine ? W.finH : W.suggested), el("p", { "class": "wic-big" }, v.question), v.askWho && el("p", {}, W.who + ": " + v.askWho.charAt(0).toLowerCase() + v.askWho.slice(1) + ".")) : el("p", {}, W.empty); }
  function opt(o) {
    var on = S.picks.indexOf(o.id) >= 0;
    return el("li", { "class": "cs-card", "data-opt": o.id }, el("p", { "class": "wic-tag" }, W.kindsNext[o.kind]), el("p", { "class": "wic-ask" }, o.text), el("p", { "class": "wic-hint" }, o.who + "."), o.burden && el("p", {}, W.burden + ": " + o.burden.charAt(0).toLowerCase() + o.burden.slice(1)), o.water && el("p", {}, W.water),
      (o.sol || o.href) && el("p", {}, o.sol ? link("/solutions/" + o.sol + "/", W.read + ": " + D.sol[o.sol]) : link(o.href[0], o.href[1])), btn("o-" + o.id, on ? W.picked : W.pick, function () { if (!on && S.picks.length > 2) { tell(W.three); return; } go(C.pick(R, S, o.id)); }, "", { "aria-pressed": on ? "true" : "false" }));
  }
  function options(v) {
    return [v.options.length ? el("ul", { "class": "wic-opts" }, v.options.map(opt)) : el("p", {}, W.nofit), v.options.length ? el("p", {}, W.responsibility) : null,
      v.more.length ? fold("more", W.moreOpts + " (" + v.more.length + ")", el("ul", { "class": "wic-opts" }, v.more.map(opt))) : null,
      v.omitted.length ? fold("left", W.left + " (" + v.omitted.length + ")", el("ul", {}, v.omitted.map(function (o) { return el("li", { "data-omit": o.id }, o.text + " " + W.leftP + ": " + o.miss.join(", ") + "."); }))) : null];
  }
  function help(v) {
    var who = [], put = function (t) { if (t && who.indexOf(t) < 0) who.push(t); };
    v.links.slice(0, 4).forEach(function (l) { put(l.check[1]); }); v.options.concat(v.more).forEach(function (o) { if (o.kind !== "try") put(o.who); });
    return [el("h3", {}, W.helpH), el("p", {}, W.helpP), who.length ? el("ul", {}, who.slice(0, 8).map(function (w) { return el("li", {}, w); })) : null, el("p", {}, W.helpAsk), el("ul", {}, W.links.filter(function (l) { return l[0] !== "/act/workplace-heat-law/" || S.concerns.indexOf("work") >= 0; }).map(function (l) { return el("li", {}, link(l[0], l[1])); })), el("p", {}, el("a", { href: "#urgent" }, D.urgentLink))];
  }
  function finish(v) {
    var pre = el("div", { "class": "wic-pre", id: "wic-pre" }); sheet(pre, v, false);
    return [el("p", {}, W.finP), pre, !S.sealed && field("who", W.whoAsk, W.whoAskP), !S.sealed && field("review", W.review, ""),
      el("div", { "class": "wic-moves" }, btn("copy", W.copy, function () { copy(C.plain(C.view(R, S))); }, "wic-btn--go"), btn("copyq", W.copyQ, function () { copy(C.view(R, S).question); }), btn("print", W.print, function () { print(false); }), btn("printq", W.printQ, function () { print(true); }))];
  }
  function costs() {
    var f = {}, box = function (k, label, type) { var id = "wic-c-" + k; f[k] = el("input", { id: id, "data-k": id, type: "text", inputmode: type || null, autocomplete: "off", maxlength: 80, on: { input: function () { draft[k] = f[k].value; } } }); f[k].value = draft[k] || ""; return el("div", { "class": "wic-field" }, el("label", { "for": id }, label), f[k]); };
    var kind = draft.kind || "more";
    return [el("p", {}, W.costP), S.costs.length ? el("ul", {}, S.costs.map(function (c, i) { return el("li", {}, C.costText(c) + " ", btn("rm-" + i, W.remove, function () { go(C.uncost(S, i)); }, "", { "aria-label": W.remove + ": " + c.what })); })) : null, C.view(R, S).overlap && el("p", { "class": "cs-note cs-note--limit" }, W.overlap),
      el("p", { "class": "wic-ask" }, W.kind), chips("kind", W.kinds, function (k) { return k === kind; }, function (k) { draft.kind = k; draw(); }), el("div", { "class": "wic-grid" }, box("what", W.what), box("low", W.low, "decimal"), box("high", W.high, "decimal"), box("unit", W.unit), box("per", W.per)),
      btn("costadd", W.costAdd, function () { var r = C.cost(S, { kind: kind, what: draft.what, low: draft.low, high: draft.high, unit: draft.unit, per: draft.per }); if (r.error) { tell(W.costErr[r.error]); return; } draft = {}; go(r.s); })];
  }
  // the optional link to the land and water guide: a plain address, opened by the reader
  function land() {
    var h = C.handoff(R, S, D.places), out; if (!h) return null;
    var id = "wic-place", sel = el("select", { id: id, "data-k": id, autocomplete: "off", on: { change: function () { var n = C.copy(S); n.place = sel.value; go(n); } } }, el("option", { value: "" }, W.place), D.places.map(function (p) { return el("option", { value: p.id }, p.name); }), el("option", { value: "none" }, W.none)); sel.value = S.place;
    var nm = h.name || ""; out = h.route === "choose" ? null : el("p", {}, (W[h.route] || W.local).replace("{p}", nm));
    return fold("land", W.landH, el("p", {}, W.landP), S.concerns.some(function (c) { return c !== "water"; }) || h.route !== "local" || S.place ? el("div", { "class": "wic-field" }, el("label", { "for": id }, W.place), sel) : null, out, h.href && el("p", {}, link(h.href, W.open), " ", el("span", { "class": "wic-hint" }, W.blankNew)));
  }

  // ---- the sheet, copying and printing ----
  function sheet(box, v, ticks) {
    box.textContent = "";
    (onlyQ && ticks ? v.paper.slice(0, 1) : v.paper).forEach(function (p, i) { add(box, el(i ? "h3" : "h2", {}, p.h)); if (!i) add(box, el("p", { "class": "wic-big" }, p.lines[0])); else add(box, el("ul", {}, p.lines.map(function (l) { return el("li", {}, l); }))); });
    if (!(onlyQ && ticks)) add(box, el("p", {}, C.END)); if (ticks && !onlyQ) add(box, [el("h3", {}, W.follow), el("ul", { "class": "wic-ticks" }, W.followL.map(function (l) { return el("li", {}, "☐ " + l); }))]);
  }
  function print(q) { onlyQ = q; window.print(); }
  function copy(t) {
    var hand = function () { var x = el("textarea", { readonly: true, rows: 8, "aria-label": W.byhand }); x.value = t; var p = document.getElementById("wic-pre"); if (p) { p.textContent = ""; p.appendChild(x); x.focus(); x.select(); } tell(W.byhand); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(function () { tell(W.copied); }, hand); else hand();
  }
  window.addEventListener("beforeprint", function () { if (stage !== "on" || step !== 4 || !S || !S.concerns.length) return; sheet(paper, C.view(R, S), true); document.body.classList.add("wic-printing"); });
  window.addEventListener("afterprint", function () { document.body.classList.remove("wic-printing"); paper.textContent = ""; onlyQ = false; });

  // ---- drawing and leaving ----
  function draw() {
    var k = document.activeElement && document.activeElement.getAttribute("data-k"); app.hidden = !stage; start.hidden = !!stage; root.classList.toggle("wic--on", !!stage); panel.textContent = ""; nav.textContent = "";
    if (!stage) return;
    if (stage === "consent") { add(panel, [head(W.consentH), el("p", { "class": "wic-big" }, "“" + W.consent + "”"), el("p", {}, W.shared), el("p", {}, W.group), el("div", { "class": "wic-moves" }, btn("yes", W.yes, function () { stage = "on"; to(0); }, "wic-btn--go"), btn("nowrite", W.noWrite, function () { wipe(); var t = document.getElementById("talk"); t.scrollIntoView(); t.querySelector("h2").setAttribute("tabindex", "-1"); t.querySelector("h2").focus({ preventScroll: true }); }))]); return; }
    add(nav, W.steps.map(function (s, i) { return el("li", {}, el("button", { type: "button", "data-k": "s-" + i, "aria-current": i === step ? "step" : null, on: { click: function () { if (i && !S.concerns.length) { tell(W.empty); return; } to(i); } } }, s[1])); }));
    if (S.mode === "together" && step < 3) add(panel, el("p", { "class": "wic-hint" }, W.role));
    if (S.sealed) add(panel, el("div", { "class": "cs-note cs-note--watch" }, el("p", { "class": "cs-note__label" }, W.sealedH), el("p", {}, W.sealedP), btn("show", W.show, function () { go(C.unseal(S, true)); }), btn("drop", W.drop, function () { S = C.unseal(S, false); past = []; draw(); })));
    add(panel, [draws[step](), moves()]); document.getElementById("wic-undo").hidden = !past.length; document.getElementById("wic-share").setAttribute("aria-pressed", S.mode === "together" ? "true" : "false");
    var f = k && root.querySelector('[data-k="' + k + '"]'); if (f) f.focus({ preventScroll: true });
  }
  function wipe() { S = C.fresh(); past = []; draft = {}; open = {}; step = 0; tab = ""; stage = ""; onlyQ = false; paper.textContent = ""; document.body.classList.remove("wic-printing"); document.getElementById("wic-sure").hidden = true; draw(); }
  function begin(m) { return function () { S = C.fresh(m); past = []; stage = m === "together" ? "consent" : "on"; to(0); }; }
  document.getElementById("wic-go").addEventListener("click", begin("explore"));
  document.getElementById("wic-direct").addEventListener("click", begin("direct"));
  document.getElementById("wic-together").addEventListener("click", begin("together"));
  document.getElementById("wic-undo").addEventListener("click", function () { if (past.length) { S = past.pop(); draw(); tell(W.undone); } });
  document.getElementById("wic-share").addEventListener("click", function () { go(C.mode(S, S.mode === "together" ? "explore" : "together")); });
  document.getElementById("wic-clear").addEventListener("click", function () { document.getElementById("wic-sure").hidden = false; document.getElementById("wic-yes").focus(); });
  document.getElementById("wic-no").addEventListener("click", function () { document.getElementById("wic-sure").hidden = true; document.getElementById("wic-clear").focus(); });
  document.getElementById("wic-yes").addEventListener("click", function () { wipe(); tell(W.cleared); document.getElementById("wic-go").focus(); });
  window.addEventListener("beforeunload", function (e) { if (stage && S && C.started(S)) { e.preventDefault(); e.returnValue = ""; } });
  window.addEventListener("pagehide", wipe); window.addEventListener("pageshow", function (e) { if (e.persisted) wipe(); });
  // a link to a folded part of the page opens it
  function land2() { var h = location.hash.slice(1), t = /^[a-z0-9-]+$/.test(h) && document.getElementById(h); if (t && root.contains(t) && t.tagName === "DETAILS") t.open = true; }
  window.addEventListener("hashchange", land2); land2();
  root.classList.add("wic--js"); wipe(); var early = window.CS_WIC_WAIT; window.CS_WIC_WAIT = null; tell(""); if (early) document.getElementById(early).click();
})();
