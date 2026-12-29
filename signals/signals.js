/* Common Shade: the finder on /signals/. The newest records are on the page (tools/build-signals.js); the rest load from
   cards.json when first needed, and /signals/all/ lists every record without a script. Filters and views live in the
   address; saved records stay in this browser. */
(function () {
  "use strict";
  var form = document.getElementById("sg-find"), list = document.getElementById("sg-list"), empty = document.getElementById("sg-empty");
  if (!form || !list || !window.URLSearchParams) return;
  var cards = [].slice.call(list.querySelectorAll(".sg-card")), status = form.querySelector(".sg-status");
  var first = cards.length, total = +list.getAttribute("data-total") || cards.length, moreUrl = list.getAttribute("data-more") || "", waiting = null, moreLink = document.getElementById("sg-morelink");
  var failed = false, fail = document.getElementById("sg-fail"), chips = document.getElementById("sg-chips");
  var KEY = "cs-signals-saved", FIELDS = ["q", "place", "period", "kind", "org", "lever", "topic", "pop", "rung", "state", "due"], VIEWS = /^(recent|commitments|findings|upcoming|saved|all)$/;
  var today = new Date(), iso = function (d) { return d.toISOString().slice(0, 10); };
  var dayKey = function (s) { return String(s || "").padEnd(10, "-"); };
  var shift = function (n) { var d = new Date(today); d.setDate(d.getDate() + n); return iso(d); };
  var saved = function () { try { return JSON.parse(localStorage.getItem(KEY) || "[]"); } catch (e) { return []; } };
  var setSaved = function (a) { try { if (a.length) localStorage.setItem(KEY, JSON.stringify(a)); else localStorage.removeItem(KEY); return true; } catch (e) { return false; } };
  function prep(cs) { cs.forEach(function (c) { var w = c.querySelector(".sg-who"); c._who = w ? w.textContent.toLowerCase() : ""; c._text = [].map.call(c.querySelectorAll(".sg-h, .sg-meta__p, .sg-who, .sg-sum, .sg-del__what"), function (el) { return el.textContent; }).join(" ").toLowerCase().replace(/\s+/g, " "); var t = c.querySelector(".sg-tools"); if (t) t.hidden = false; }); }
  prep(cards);
  var use = document.getElementById("sg-use"); if (use) use.hidden = false;
  function loadAll(done) {
    if (!moreUrl) { done(); return; }
    if (waiting) { waiting.push(done); return; }
    waiting = [done]; failed = false; if (fail) fail.hidden = true; list.setAttribute("aria-busy", "true"); status.textContent = "Loading the other records…";
    var slow = setTimeout(function () { status.innerHTML = 'Still loading the other records. <a href="/signals/all/">Every record is also on one page</a>.'; }, 6000);
    fetch(moreUrl).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }).then(function (j) {
      var older = document.getElementById("sg-older"); if (older) older.parentNode.removeChild(older);
      var have = {}; cards.forEach(function (c) { have[c.id] = 1; });
      var box = document.createElement("div"); box.innerHTML = j.cards.filter(function (c) { return !have[c.id]; }).map(function (c) { return c.html; }).join("");
      var added = [].slice.call(box.querySelectorAll(".sg-card")); added.forEach(function (c) { list.appendChild(c); });
      clearTimeout(slow); list.removeAttribute("aria-busy"); prep(added); cards = cards.concat(added); moreUrl = "";
      var w = waiting; waiting = null; w.forEach(function (f) { f(); });
    }).catch(function () {
      // a request that did not finish says nothing about what matches: show what is here, and say plainly that it is partial
      clearTimeout(slow); list.removeAttribute("aria-busy"); failed = true;
      var w = waiting; waiting = null; w.forEach(function (f) { f(); });
      if (fail) fail.hidden = false; if (moreLink) moreLink.hidden = false; empty.hidden = true;
    });
  }
  if (fail) fail.addEventListener("click", function (ev) { if (ev.target.closest("[data-retry]")) loadAll(function () { apply(read()); if (!failed) { status.focus({ preventScroll: true }); if (location.hash) reveal(); } }); });
  var olderList = document.getElementById("sg-older");
  if (olderList) olderList.addEventListener("click", function (ev) { var a = ev.target.closest("a"); if (!a) return; ev.preventDefault();
    var id = a.getAttribute("href").split("#")[1]; history.pushState(null, "", location.pathname + location.search + "#" + id); reveal(); });
  if (moreLink) { var mb = document.createElement("a"); mb.href = "?view=all"; mb.setAttribute("data-view", "all"); mb.className = "sx-more"; mb.textContent = "Show all " + total + " records"; moreLink.insertBefore(mb, moreLink.firstChild); }

  function nameOf(el) { return el.closest("label").querySelector("span").textContent; }
  function read() {
    var p = new URLSearchParams(location.search), s = { view: p.get("view") || "recent", layout: p.get("layout") === "table" ? "table" : "cards" };
    FIELDS.forEach(function (f) { s[f] = p.get(f) || ""; });
    if (p.get("recent") && !s.period) s.period = "90";   // older links
    s.off = [];
    if (!VIEWS.test(s.view)) { s.off.push("a view, “" + s.view.slice(0, 40) + "”"); s.view = "recent"; }
    // an unknown value is dropped and said so
    FIELDS.forEach(function (f) { var el = form.elements[f]; if (s[f] && el && el.options && ![].some.call(el.options, function (o) { return o.value === s[f]; })) { s.off.push(nameOf(el).toLowerCase() + ", “" + s[f].slice(0, 40) + "”"); s[f] = ""; } });
    return s;
  }
  function write(s, push) {
    var p = new URLSearchParams();
    if (s.view !== "recent") p.set("view", s.view);
    if (s.layout === "table") p.set("layout", "table");
    FIELDS.forEach(function (f) { if (s[f]) p.set(f, s[f]); });
    var qs = p.toString(), url = location.pathname + (qs ? "?" + qs : "");
    if (url !== location.pathname + location.search + location.hash) history[push ? "pushState" : "replaceState"](null, "", url);
  }
  function toForm(s) {
    FIELDS.forEach(function (f) { var el = form.elements[f]; if (!el) return; if (el.type === "checkbox") el.checked = !!s[f]; else if ([].some.call(el.options || [], function (o) { return o.value === s[f]; }) || /^(search|text)$/.test(el.type)) el.value = s[f]; else el.value = ""; });
    [].forEach.call(form.querySelectorAll("[data-layout]"), function (b) { b.setAttribute("aria-pressed", String(b.getAttribute("data-layout") === s.layout)); });
    [].forEach.call(form.querySelectorAll(".sx-views [data-view]"), function (a) { if (a.getAttribute("data-view") === s.view) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current"); });
    [].forEach.call(form.querySelectorAll("[data-panel]"), function (x) { x.hidden = x.getAttribute("data-panel") !== s.view; });
  }
  function fromForm(view, layout) {
    var s = { view: view || read().view, layout: layout || read().layout };
    FIELDS.forEach(function (f) { var el = form.elements[f]; s[f] = !el ? "" : el.type === "checkbox" ? (el.checked ? "1" : "") : el.value.trim(); });
    return s;
  }
  var has = function (c, attr, v) { return (" " + (c.getAttribute(attr) || "") + " ").indexOf(" " + v + " ") > -1; };
  function match(c, s, sv) {
    if (s.view === "commitments" && c.getAttribute("data-kind") !== "commitment") return false;
    if (s.view === "findings" && c.getAttribute("data-kind") !== "finding") return false;
    if (s.view === "upcoming" && !(dayKey(c.getAttribute("data-up")) > dayKey(iso(today)) || (c.getAttribute("data-due") && dayKey(c.getAttribute("data-due")) <= dayKey(shift(60))))) return false;
    if (s.view === "saved" && sv.indexOf(c.id) < 0) return false;
    if (s.q) { var words = s.q.toLowerCase().split(/\s+/).filter(Boolean), t = c._text || ""; if (!words.every(function (w) { return t.indexOf(w) > -1; })) return false; }
    if (s.place && !has(c, "data-places", s.place)) return false;
    if (s.kind && c.getAttribute("data-kind") !== s.kind) return false;
    if (s.lever && !has(c, "data-levers", s.lever)) return false;
    if (s.topic && !has(c, "data-topics", s.topic)) return false;
    if (s.pop && !has(c, "data-pops", s.pop)) return false;
    if (s.rung && !has(c, "data-rungs", s.rung)) return false;
    if (s.state && !has(c, "data-states", s.state)) return false;
    if (s.org && !s.org.toLowerCase().split(/\s+/).every(function (w) { return (c._who || "").indexOf(w) > -1; })) return false;
    if (s.period) { var l = c.getAttribute("data-latest") || ""; if (s.period.length === 4 ? l.slice(0, 4) !== s.period : !(dayKey(l) >= dayKey(shift(-s.period)))) return false; }
    if (s.due && !(c.getAttribute("data-due") && dayKey(c.getAttribute("data-due")) <= dayKey(shift(30)))) return false;
    return true;
  }
  var ORDER = {
    recent: function (a, b) { return dayKey(b.getAttribute("data-latest")).localeCompare(dayKey(a.getAttribute("data-latest"))); },
    upcoming: function (a, b) { var x = function (c) { var u = c.getAttribute("data-up"), d = c.getAttribute("data-due"); return dayKey(u && dayKey(u) > dayKey(iso(today)) ? u : d); }; return x(a).localeCompare(x(b)); }
  };
  ORDER.saved = ORDER.commitments = ORDER.findings = ORDER.all = ORDER.recent;
  var SECOND = ["kind", "org", "lever", "topic", "pop", "rung", "state", "due"];
  var emptyText = empty.firstChild && empty.firstChild.nodeType === 3 ? empty.firstChild : null, emptyWords = emptyText ? emptyText.textContent : "";
  function drawChips(s) {
    if (!chips) return;
    var on = FIELDS.filter(function (f) { return s[f]; });
    chips.hidden = !on.length;
    chips.innerHTML = on.map(function (f) {
      var el = form.elements[f], lab = el && nameOf(el);
      var v = !el ? s[f] : el.type === "checkbox" ? lab : el.type === "search" ? "Words: " + s[f] : el.type === "text" ? lab + ": " + s[f] : el.options[el.selectedIndex].text.replace(/ \(\d+\)$/, "");
      return '<button type="button" data-off="' + f + '">' + escH(v) + ' <span aria-hidden="true">×</span><span class="visually-hidden">, remove this filter</span></button>'; }).join("") +
      (on.length ? '<button type="button" class="sg-link" data-act="reset">Clear all</button>' : "");
  }
  function apply(s) {
    var sv = saved(), shown = cards.filter(function (c) { var ok = match(c, s, sv); c.hidden = !ok; return ok; });
    var latestOnly = !needsAll(s);
    shown.sort(ORDER[s.view]).forEach(function (c) { list.appendChild(c); });
    if (latestOnly) shown.splice(first).forEach(function (c) { c.hidden = true; });   // the latest only, even once all are loaded
    cards.filter(function (c) { return c.hidden; }).forEach(function (c) { list.appendChild(c); });
    empty.hidden = shown.length > 0 || failed;
    if (emptyText) emptyText.textContent = s.view === "saved" && !sv.length ? "Nothing is saved in this browser yet. Press Save on any record to keep it here. " : emptyWords;
    if (fail) fail.hidden = !failed; drawChips(s);
    if (tableBox) { list.hidden = s.layout === "table"; tableBox.hidden = s.layout !== "table" || !shown.length; if (s.layout === "table") table(shown); }
    var active = FIELDS.filter(function (f) { return s[f]; }).length, more = FIELDS.filter(function (f) { return SECOND.indexOf(f) > -1 && s[f]; }).length;
    var off = document.getElementById("sx-off"); if (off) { off.hidden = !(s.off && s.off.length); off.textContent = off.hidden ? "" : "This address asks for something Signals does not hold (" + s.off.join("; ") + "). That part was left out."; }
    var own = form.querySelector("[data-own]"); if (own) own.textContent = s.view === "upcoming" ? ownWords(shown.filter(function (c) { return !(dayKey(c.getAttribute("data-up")) > dayKey(iso(today))); }).length) : "";
    var nf = form.querySelector(".sg-nf"), det = form.querySelector(".sg-more-f");
    if (nf) nf.textContent = more ? "(" + more + " on)" : ""; if (det && more && !det.open) det.open = true;
    status.textContent = (latestOnly ? "The " + shown.length + " latest of " + total + " records" : failed ? shown.length + " of the " + cards.length + " records that loaded" : shown.length + " of " + total + " records") + (active ? ", with " + active + " filter" + (active > 1 ? "s" : "") : "") + (shown.length > 1 ? s.view === "upcoming" ? ", nearest review first." : ", latest development first." : ".");
    if (moreLink) moreLink.hidden = !latestOnly && !failed; drawSaved(sv);
    cards.forEach(function (c) { var b = c.querySelector(".sg-save"); if (b) { var on = sv.indexOf(c.id) > -1; b.setAttribute("aria-pressed", String(on)); b.firstChild.nodeValue = on ? "Saved" : "Save"; } });
    return shown;
  }
  function ownWords(n) { return n ? "Below: " + (n === 1 ? "one record" : n + " records") + " due for Common Shade's own review within 60 days. A review date is ours. It is not a decision by the institution named." : ""; }
  function drawSaved(sv) {
    var c = form.querySelector("[data-saved-c]"), r = document.querySelector("[data-saved-rail]"); if (c) c.textContent = sv.length ? "(" + sv.length + ")" : "";
    if (r) { r.hidden = !sv.length; r.querySelector("[data-saved-n]").textContent = sv.length + (sv.length === 1 ? " record is" : " records are") + " saved in this browser."; }
  }
  // hide dates passed since the build
  [].forEach.call(document.querySelectorAll("[data-on]"), function (x) { if (x.getAttribute("data-on") <= iso(today)) x.hidden = true; });
  // institution names load on first use
  var org = form.elements.org; if (org) org.addEventListener("focus", function () { getRows(function (R) { var dl = document.getElementById("sg-orgs"); if (!R || !dl || dl.firstChild) return;
    var seen = {}; Object.keys(R).forEach(function (k) { var w = R[k] && R[k].who; if (w) seen[w] = 1; }); Object.keys(seen).sort().forEach(function (w) { var o = document.createElement("option"); o.value = w; dl.appendChild(o); }); }); }, { once: true });
  var needsAll = function (s) { return s.view !== "recent" || s.layout === "table" || FIELDS.some(function (f) { return s[f]; }); };
  function go(push, view, layout) { var s = fromForm(view, layout); write(s, push); toForm(s); if (needsAll(s)) loadAll(function () { apply(s); }); else apply(s); }
  // a choice is a step Back can undo; typing is one step, however many letters
  var t, typing = false;
  form.addEventListener("input", function (ev) { if (!/^(search|text)$/.test(ev.target.type)) return; clearTimeout(t); t = setTimeout(function () { go(!typing); typing = true; }, 200); });
  form.addEventListener("focusout", function (ev) { if (/^(search|text)$/.test(ev.target.type)) typing = false; });
  form.addEventListener("change", function (ev) { if (/^(search|text)$/.test(ev.target.type)) return; go(true); });
  document.getElementById("records").addEventListener("click", function (ev) {
    var v = ev.target.closest("a[data-view]"), a = ev.target.closest("[data-act]");
    if (v) { if (ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.button) return; ev.preventDefault(); go(true, v.getAttribute("data-view")); if (!v.closest(".sx-views")) { form.scrollIntoView(); var cur = form.querySelector(".sx-views [aria-current]"); if (cur) cur.focus({ preventScroll: true }); } return; }
    var l = ev.target.closest("[data-layout]"); if (l) { go(true, null, l.getAttribute("data-layout")); return; }
    var off = ev.target.closest("[data-off]");
    if (off) { var i = [].indexOf.call(chips.children, off), el = form.elements[off.getAttribute("data-off")]; if (el) { if (el.type === "checkbox") el.checked = false; else el.value = ""; } go(true);
      var next = chips.querySelectorAll("[data-off]"); (next[Math.min(i, next.length - 1)] || status).focus(); return; }
    if (!a) return;
    var act = a.getAttribute("data-act");
    if (act === "reset") { form.reset(); go(true); status.focus({ preventScroll: true }); }
    if (act === "share") copy(location.href, a);
    if (act === "print") loadAll(function () { apply(read()); briefing(); });
    if (act === "download") loadAll(function () { apply(read()); download(); });
    if (act === "csv" || act === "json") loadAll(function () { apply(read()); exportView(act, a); });
    if (act === "whatsapp") loadAll(function () { apply(read()); whatsapp(a); });
    if (act === "clear-saved") { setSaved([]); apply(read()); status.textContent = "Saved records forgotten in this browser."; }
  });
  window.addEventListener("popstate", function () { var s = read(); toForm(s); if (needsAll(s)) loadAll(function () { apply(s); }); else apply(s); });
  list.addEventListener("click", function (ev) {
    var b = ev.target.closest(".sg-save"), c = ev.target.closest(".sg-copy");
    if (b) { var id = b.getAttribute("data-save"), a = saved(), i = a.indexOf(id); if (i > -1) a.splice(i, 1); else a.push(id);
      if (!setSaved(a)) { status.textContent = "This browser is not letting the page save anything."; return; } apply(read()); }
    if (c) copy(location.origin + location.pathname + "#" + c.getAttribute("data-copy"), c);
  });
  function copy(text, btn, words, then) {
    var ask = function () { window.prompt("Copy this:", text); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(function () { var old = btn.textContent; btn.textContent = words || "Link copied"; if (then) status.textContent = then; setTimeout(function () { btn.textContent = old; }, 1600); }, ask); else ask();
  }
  function visible() { return cards.filter(function (c) { return !c.hidden; }); }
  // the compact table and the downloads read the same rows, so a download says what the table shows
  var tableBox = document.getElementById("sg-table"), rows = null, rowsWait = null;
  function getRows(done) {
    if (rows) { done(rows); return; } if (rowsWait) { rowsWait.push(done); return; } rowsWait = [done];
    fetch("/signals/records.json" + (moreUrl.match(/\?v=\d+/) || [""])[0]).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }).then(function (j) {
      rows = {}; j.records.forEach(function (r) { rows[r.id] = r; }); rows._fields = j.fields; var w = rowsWait; rowsWait = null; w.forEach(function (f) { f(rows); });
    }).catch(function () { var w = rowsWait; rowsWait = null; status.textContent = "The table and downloads could not be loaded: check the connection and try again, or use the cards."; w.forEach(function (f) { f(null); }); });
  }
  var escH = function (x) { return String(x == null ? "" : x).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  function table(shown) {
    tableBox.setAttribute("aria-busy", "true");
    getRows(function (R) {
      tableBox.removeAttribute("aria-busy");
      if (!R) { tableBox.hidden = true; list.hidden = false; return; }
      var cols = [["Record", "title"], ["Kind", "kind"], ["Who and where", "who"], ["Latest development", "latest_development"], ["Furthest step with evidence", "furthest_step_with_evidence"], ["Evidence for that step", "evidence_for_that_step"], ["Next scheduled step", "next_scheduled_step"]];
      tableBox.innerHTML = '<table class="fo-table"><thead><tr>' + cols.map(function (c) { return '<th scope="col">' + c[0] + "</th>"; }).join("") + "</tr></thead><tbody>" +
        shown.map(function (c) { var r = R[c.id]; if (!r) return ""; return '<tr><th scope="row"><a href="#' + escH(r.id) + '" data-to-card>' + escH(r.title) + "</a></th><td>" + escH(r.kind) + "</td><td>" + escH(r.who) + " · " + escH(r.where) + "</td><td>" + escH(r.latest_development) + "</td><td>" + escH(r.furthest_step_with_evidence || "No step with evidence yet") + "</td><td>" + escH(r.evidence_for_that_step || "–") + "</td><td>" + escH(r.next_scheduled_step || "–") + "</td></tr>"; }).join("") + "</tbody></table>";
    });
  }
  if (tableBox) tableBox.addEventListener("click", function (ev) { var a = ev.target.closest("[data-to-card]"); if (!a) return; ev.preventDefault(); var id = a.getAttribute("href").slice(1);
    go(true, null, "cards"); history.replaceState(null, "", location.pathname + location.search + "#" + id); reveal(); var c = document.getElementById(id), h = c && c.querySelector(".sg-h a"); if (h) h.focus({ preventScroll: true }); });
  function save(name, text, type) {
    var blob = new Blob([text], { type: type }), a = document.createElement("a");
    a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  }
  function exportView(kind) {
    getRows(function (R) { if (!R) return;
      var pick = visible().map(function (c) { return R[c.id]; }).filter(Boolean), F = R._fields, name = "common-shade-signals-" + iso(today);
      if (kind === "json") save(name + ".json", JSON.stringify({ about: "Records shown on Common Shade's Signals page for the view " + location.href + ". Missing evidence means not verified, not failed. Every record: https://commonshade.asia/signals/records.json", licence: "CC BY 4.0", prepared: iso(today), fields: F, records: pick }, null, 1), "application/json");
      else save(name + ".csv", [F.join(",")].concat(pick.map(function (r) { return F.map(function (k) { var v = String(r[k] == null ? "" : r[k]); return /[",\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; }).join(","); })).join("\n") + "\n", "text/csv;charset=utf-8");
      status.textContent = "Downloaded " + pick.length + " records as " + kind.toUpperCase() + ".";
    });
  }
  function whatsapp(btn) {
    var v = visible(), msg = ["Signals from Common Shade: which way the response to extreme heat is moving, so far mainly in South and Southeast Asia.", v.length + " record" + (v.length === 1 ? "" : "s") + " in this view" + (v.length > 5 ? ", the first five:" : ":")]
      .concat(v.slice(0, 5).map(function (c) { return "- " + txt(c.querySelector(".sg-h")) + " (" + txt(c.querySelector(".sg-meta__d")).replace(/^Latest development /, "latest development ") + ")"; }))
      .concat(["Missing evidence means not verified, not failed.", location.href.split("#")[0]]).join("\n");
    copy(msg, btn, "Copied, paste it into a chat", "Message copied for WhatsApp.");
  }
  var opened = [];
  function expand() { visible().forEach(function (c) { [].forEach.call(c.querySelectorAll("details"), function (d) { if (!d.open) { d.open = true; opened.push(d); } }); }); document.documentElement.classList.add("sg-printing"); }
  function fold() { opened.forEach(function (d) { d.open = false; }); opened = []; document.documentElement.classList.remove("sg-printing"); }
  window.addEventListener("beforeprint", expand); window.addEventListener("afterprint", fold);
  function briefing() { var h = document.documentElement; expand(); h.classList.add("sg-view-print"); window.print(); setTimeout(function () { fold(); h.classList.remove("sg-view-print"); }, 1000); }
  var txt = function (el) { return el ? el.textContent.replace(/\s+/g, " ").trim() : ""; };
  function download() {
    var s = read(), L = ["# Signals briefing, Common Shade", "", "Prepared " + iso(today) + " from " + location.href, "",
      "What this is: records from commonshade.asia/signals/ matching the view below. A selection of developments the site has checked, not a census. Evidence states: checked against an original source; reported by secondary sources (original not checked); not verified. Missing evidence means not verified, not failed.", "",
      "View: " + s.view + (FIELDS.filter(function (f) { return s[f]; }).length ? "; filters: " + FIELDS.filter(function (f) { return s[f]; }).map(function (f) { return f + "=" + s[f]; }).join(", ") : "") , ""];
    visible().forEach(function (c) {
      L.push("## " + txt(c.querySelector(".sg-h")), "", [].map.call(c.querySelector(".sg-meta").children, txt).join(" · ") + ". " + txt(c.querySelector(".sg-who")), "", txt(c.querySelector(".sg-sum")), "");
      var r = c.querySelector(".sg-rlv"); if (r) L.push(txt(r), "");
      var u = c.querySelector(".sg-up"); if (u) L.push(txt(u), "");
      [].forEach.call(c.querySelectorAll(".sg-del"), function (d) { L.push("### " + txt(d.querySelector(".sg-del__what"))); [].forEach.call(d.querySelectorAll(".sg-check li"), function (li) { L.push("- " + txt(li.querySelector(".sg-check__l")).replace(/^\S+\s/, "") + ": " + txt(li.querySelector(".sg-check__t"))); }); var g = d.querySelector(".sg-gaps"); if (g) L.push("- " + txt(g)); L.push(""); });
      [].forEach.call(c.querySelectorAll(".sg-unk li"), function (li) { L.push("- Not known yet: " + txt(li)); });
      [].forEach.call(c.querySelectorAll(".sg-next"), function (n) { L.push(txt(n).replace(/^What would change this record/, "What would change this record: ").replace(/^What to watch/, "What to watch: ")); });
      L.push("", txt(c.querySelector(".sg-review")).replace(/What a review covers$/, "").replace(/^Review/, "Review: "), "", "Sources:");
      var seen = {}; [].forEach.call(c.querySelectorAll(".sg-ev__src a"), function (a) { if (!seen[a.href]) { seen[a.href] = 1; L.push("- " + txt(a).replace(/ \(opens in a new tab\)$/, "") + ": " + a.href); } });
      L.push("", "Record: " + location.origin + location.pathname + "#" + c.id, "");
    });
    save("common-shade-signals-" + iso(today) + ".md", L.join("\n"), "text/markdown;charset=utf-8");
    status.textContent = "Downloaded " + visible().length + " records as text.";
  }
  var start = read(); toForm(start); if (needsAll(start)) loadAll(function () { apply(start); }); else apply(start);
  // a link to a record or milestone opens its record, even if filters would hide it
  function reveal() {
    var id = decodeURIComponent(location.hash.slice(1)); if (!id) return;
    var el = document.getElementById(id);
    if (!el || (moreUrl && el.closest("#sg-older"))) { if (moreUrl && !failed) loadAll(function () { apply(read()); var t = document.getElementById(id); if (t && !t.closest("#sg-older")) reveal(); else if (failed && fail) { fail.querySelector("a").href = "/signals/all/#" + id; fail.scrollIntoView({ block: "center" }); } }); return; }
    var card = el.closest(".sg-card"); if (card && card.hidden) { form.reset(); var keep = location.hash, all = fromForm("all", "cards"); history.replaceState(null, "", location.pathname + "?view=all" + keep); toForm(all); apply(all); }
    if (card && list.hidden) { list.hidden = false; if (tableBox) tableBox.hidden = true; }
    var det = el.closest("details"); if (det) det.open = true;
    // the closed COP31 watch is folded: a link to it (the cards' "COP31 watch" tag, older links) opens the fold
    if (id === "cop31") { var fold = document.getElementById("cop31-fold"); if (fold) fold.open = true; }
    if (!card && id !== "cop31") return;   // a section: the browser is already there
    var r = card && card.querySelector(".sg-rec"); if (r) r.open = true;
    var f = !card ? null : el === card ? card.querySelector(".sg-h a") : el; if (f) { if (f === el) f.tabIndex = -1; f.focus({ preventScroll: true }); }
    el.scrollIntoView();
    // cards above render lazily (content-visibility) and can change height: settle on the target once they have
    setTimeout(function () { el.scrollIntoView(); }, 350);
  }
  window.addEventListener("hashchange", reveal); reveal();
})();
