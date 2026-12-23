// Page script for /when-the-rains-fail/ and its two child pages (tools/build-rains-fail.js). Everything it does is already
// readable without it. Nothing chosen here is stored, sent or put in an address, and it is gone on leaving the page.
(function () {
  "use strict";
  var C = window.CS_RAIN, $ = function (id) { return document.getElementById(id); }, all = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  if (!C) return;
  function read(id) { var e = $(id); try { return e && JSON.parse(e.textContent); } catch (x) { return null; } }
  function el(t, s) { var e = document.createElement(t); if (s !== undefined) e.textContent = s; return e; }
  var resets = [], dirty = function () { return false; };
  all(".wtr-js").forEach(function (e) { e.hidden = false; });

  // 1. the links: a reason breaks its own link, and what comes after asks for another reason
  var G = read("wtr-data");
  if (G) (function () {
    var box = $("wtr-said"), st = $("wtr-said-st"), inputs = all("input", box); box.hidden = false;
    function draw(say) {
      var said = {}; inputs.forEach(function (i) { if (i.checked) said[i.value] = true; });
      var c = C.chain(G.links, G.reasons, said), gone = c.filter(function (l) { return l.state === "broken"; }).length;
      c.forEach(function (l) { var li = $("link-" + l.id); li.setAttribute("data-s", l.state); li.querySelector(".wtr-state").textContent = G.states[l.state]; });
      if (say) st.textContent = !gone ? "" : c[0].state === "broken" ? G.allGone : gone === 1 ? "One link is gone. Look at what comes after it." : gone + " links are gone. Look at what comes after them.";
    }
    function reset() { inputs.forEach(function (i) { i.checked = false; }); st.textContent = ""; draw(false); }
    box.addEventListener("change", function () { draw(true); });
    $("wtr-clear").addEventListener("click", reset); resets.push(reset); reset();
  })();

  // 2. the made-up families
  var L = read("wtr-living");
  if (L) (function () {
    var fam = $("wtr-fam"), start = $("wtr-start"), st = $("wtr-st"), marks = {};
    function F() { return L.families.filter(function (f) { return f.id === fam.value; })[0]; }
    function name(f, id) { return f.sources.filter(function (s) { return s.id === id; })[0].t.toLowerCase(); }
    function shared(f) { return C.leaning(f, marks[f.id]).shared.map(function (d) { return f.deps.filter(function (x) { return x.id === d.id; })[0].t + ": " + d.on.map(function (o) { return name(f, o); }).join(", "); }); }
    function draw() {
      var f = F();
      L.families.forEach(function (x) { $(x.id).hidden = x !== f; });
      all("[data-dep]", $(f.id)).forEach(function (li) { var m = (marks[f.id] || {})[li.getAttribute("data-dep")]; li.classList.toggle("wtr-off", m === "no"); all("button", li).forEach(function (b) { b.setAttribute("aria-pressed", String(b.getAttribute("data-m") === m)); }); });
      var box = $(f.id).querySelector("[data-lean]"), s = shared(f), ul = el("ul"), p = el("p"); box.textContent = "";
      if (!s.length) { box.appendChild(el("p", L.ui.none)); return; }
      p.appendChild(el("b", L.ui.two)); s.forEach(function (t) { ul.appendChild(el("li", t)); }); box.appendChild(p); box.appendChild(ul);
    }
    function turn() {
      var order = [], i; for (i = 0; i < L.cols; i++) order.push(i); order = C.turn(order, +start.value);
      all(".wtr-cal tr").forEach(function (tr) { order.forEach(function (k) { tr.appendChild(tr.querySelector('[data-c="' + k + '"]')); }); });
    }
    function reset() { marks = {}; fam.selectedIndex = 0; start.selectedIndex = 0; st.textContent = ""; turn(); draw(); }
    dirty = function () { return Object.keys(marks).some(function (k) { return Object.keys(marks[k]).length; }); };
    fam.addEventListener("change", function () { st.textContent = ""; draw(); }); start.addEventListener("change", turn);
    document.addEventListener("click", function (e) {
      var b = e.target.closest && e.target.closest(".wtr-yn button"); if (!b) return;
      var id = b.closest("[data-dep]").getAttribute("data-dep"), f = F(), m = marks[f.id] = marks[f.id] || {}, v = b.getAttribute("data-m");
      if (m[id] === v) delete m[id]; else m[id] = v; st.textContent = ""; draw();
    });
    $("wtr-undo").addEventListener("click", function () { delete marks[F().id]; st.textContent = ""; draw(); });
    $("wtr-print").addEventListener("click", function () { window.print(); });
    $("wtr-copy").addEventListener("click", function () {
      var f = F(), s = shared(f), m = marks[f.id] || {}, t = [L.ui.title, L.ui.made, "", f.name, "", s.length ? L.ui.two : L.ui.none].concat(s.map(function (x) { return "- " + x; }), ["", L.ui.ask + ":"], f.deps.filter(function (d) { return m[d.id] !== "no"; }).map(function (d) { return "- " + d.ask; })).join("\n");
      function no() { st.textContent = L.ui.copyNo; }
      try { navigator.clipboard.writeText(t).then(function () { st.textContent = L.ui.copied; }, no); } catch (x) { no(); }
    });
    resets.push(reset); reset();
  })();

  // 3. the talukas, on the date a reader chooses. Today is the first choice, so a status ages by itself.
  var M = read("wtr-mh");
  if (M) (function () {
    var f = $("wtr-f"), n = $("wtr-n"), date = $("wtr-date"), now = new Date(), two = function (x) { return (x < 10 ? "0" : "") + x; };
    var today = now.getFullYear() + "-" + two(now.getMonth() + 1) + "-" + two(now.getDate()), days = "January February March April May June July August September October November December".split(" ");
    var trs = all("#wtr-tab tbody tr").map(function (tr) { return { tr: tr, id: tr.id, name: tr.cells[0].textContent, also: [tr.getAttribute("data-q") || ""], district: tr.closest("[data-d]").getAttribute("data-d"), order: tr.getAttribute("data-o") || null, area: tr.getAttribute("data-a") }; });
    function long(s) { var p = s.split("-"); return +p[2] + " " + days[p[1] - 1] + " " + p[0]; }
    function draw(e) {
      var q = { q: $("wtr-q").value, district: $("wtr-d").value, date: date.value, state: $("wtr-s").value, area: $("wtr-a").value }, bad = C.day(q.date) === null, on = q.q.trim() || q.district || q.state || q.area, hit = bad ? [] : C.pick(trs, q, M.orders);
      trs.forEach(function (r) { var s = C.standing(r, M.orders, q.date, M.months), o = s.order && M.orders.filter(function (x) { return x.id === s.order; })[0], td = r.tr.cells[1]; td.setAttribute("data-s", s.state); td.textContent = M.st[s.state].replace("{date}", o ? long(o.date) : ""); r.tr.hidden = !bad && hit.indexOf(r) < 0; });
      all("#wtr-tab [data-d]").forEach(function (d) { var c = hit.filter(function (r) { return r.district === d.getAttribute("data-d"); }).length; d.hidden = !bad && !c; d.querySelector("[data-n]").textContent = (bad ? "" : c + (c === 1 ? " taluka" : " talukas")); if (e) d.open = !!on && !!c; });
      $("wtr-empty").hidden = bad || hit.length > 0;
      $("wtr-tab").setAttribute("data-ask", $("wtr-ask").value);
      n.textContent = bad ? M.st.date + "." : M.count.replace("{n}", hit.length).replace("{all}", M.all) + ", as on " + long(q.date) + "." + (bad || !$("wtr-ask").value ? "" : " " + M.note[$("wtr-ask").value]);
    }
    function reset() { all("input[type=search]", f).forEach(function (i) { i.value = ""; }); all("select", f).forEach(function (s) { s.selectedIndex = 0; }); date.value = today; }
    f.addEventListener("submit", function (e) { e.preventDefault(); }); f.addEventListener("input", draw); f.addEventListener("change", draw);
    f.addEventListener("reset", function (e) { e.preventDefault(); reset(); draw(true); }); reset(); draw();
    function go() { var r = location.hash && $(location.hash.slice(1)); if (r && r.tagName === "TR") { r.closest("details").open = true; r.scrollIntoView(); } }
    window.addEventListener("hashchange", go); go();
  })();

  // coming back shows the page as it first was; leaving with marks made asks first
  window.addEventListener("pageshow", function (e) { if (e.persisted) resets.forEach(function (f) { f(); }); });
  window.addEventListener("beforeunload", function (e) { if (dirty()) { e.preventDefault(); e.returnValue = ""; } });
})();
