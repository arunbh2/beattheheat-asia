/* One page for a meeting (/plan/#one-page): draws the sheet from /plan/meeting-sheet.json (tools/meeting-sheet.js). The file is
   fetched when a reader asks for a sheet. Nothing typed is stored or sent. */
(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); }, f = $("ms-f"); if (!f || !window.fetch || !window.Promise) return;
  var city = $("ms-city"), name = $("ms-name"), set = $("ms-set"), st = $("ms-st"), out = $("ms-out"), D = null, now = null;
  var esc = function (t) { return String(t == null ? "" : t).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  f.hidden = false; $("ms-nojs").hidden = true;
  var other = function () { $("ms-other").hidden = city.value !== "other"; };
  city.addEventListener("change", other); other();
  function model() {
    var c = D.cities.filter(function (x) { return x.id === city.value; })[0] || null, s = D.sets.filter(function (x) { return x.id === set.value; })[0], refs = [];
    var ref = function (x) { for (var i = 0; i < refs.length; i++) if (refs[i].url === x.url) return i + 1; refs.push(x); return refs.length; };
    var place = c ? c.name : name.value.trim(), W = D.words, t = new Date(), day = t.getDate() + " " + ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"][t.getMonth()] + " " + t.getFullYear();
    var facts = c ? [[W.heat, c.heat, []], [W.plan, c.plan, c.src.map(ref)]].concat(c.loop ? [[W.cycle, c.loop.name + ". " + c.loop.why, [ref(c.loop.src)]]] : []) : [];
    return { place: place, day: day, set: s.label, facts: facts, warn: c && c.warn, url: c ? "/cities/" + c.id + "/" : "",
      ms: s.m.map(function (m) { return { s: m.s, k: m.k, f: m.f, c: m.c, l: m.l, a: m.a, u: m.u, r: ref({ label: m.src.label, url: m.src.url, y: m.y }) }; }),
      d: s.m.map(function (m) { return m.d; }).sort()[0], refs: refs };
  }
  var sup = function (r) { return r.length ? ' <sup>[' + r.join(", ") + "]</sup>" : ""; };
  function html(m) {
    var W = D.words, C = W.cols;
    return '<p class="ms__k">' + esc(W.draft) + " · " + esc(m.day) + '</p><h2 class="ms__t">' + esc(m.set) + (m.place ? " in " + esc(m.place) : "") + '</h2><p class="ms__sub">' + esc(W.title) + "</p>" +
      "<h3>" + (m.place ? esc(W.file) + " " + esc(m.place) : esc(W.file) + " this place") + "</h3>" + (m.facts.length ? '<dl class="ms__d">' + m.facts.map(function (x) { return "<div><dt>" + esc(x[0]) + "</dt><dd>" + esc(x[1]) + sup(x[2]) + "</dd></div>"; }).join("") + "</dl>" : "<p>" + esc(W.none) + "</p>") +
      "<h3>" + esc(W.measures) + "</h3><p class=\"ms__n\">" + esc(W.mNote) + '</p><table class="ms__m"><thead><tr>' + C.map(function (x) { return '<th scope="col">' + esc(x) + "</th>"; }).join("") + "</tr></thead><tbody>" +
      m.ms.map(function (x) { return '<tr><th scope="row"><a href="' + esc(x.u) + '">' + esc(x.s) + "</a></th>" + [[x.f, [x.r]], [x.c, []], [x.l, []], [x.a, []]].map(function (v, i) { return '<td data-l="' + esc(C[i + 1]) + '">' + "<span>" + esc(v[0]) + sup(v[1]) + "</span></td>"; }).join("") + "</tr>"; }).join("") + "</tbody></table>" +
      "<h3>" + esc(W.decide) + '</h3><dl class="ms__b">' + W.rows.map(function (x) { return "<div><dt>" + esc(x) + "</dt><dd></dd></div>"; }).join("") + "</dl>" +
      "<h3>" + esc(W.ill) + '</h3><p class="ms__n">' + esc(W.illP) + '</p><dl class="ms__b">' + W.illRows.map(function (x) { return "<div><dt>" + esc(x) + "</dt><dd></dd></div>"; }).join("") + "</dl>" +
      "<h3>" + esc(W.agenda) + '</h3><ol class="ms__a">' + W.steps.map(function (x) { return "<li><b>" + esc(x[0]) + "</b> " + esc(x[1]) + "</li>"; }).join("") + "</ol>" +
      "<h3>" + esc(W.limits) + "</h3><p>" + esc(W.limit) + (m.warn ? " " + esc(W.warn) + ': <a href="' + esc(m.warn.url) + '">' + esc(m.warn.label) + "</a>." : "") + "</p>" +
      "<h3>" + esc(W.src) + '</h3><ol class="ms__r">' + m.refs.map(function (r) { return '<li><a href="' + esc(r.url) + '">' + esc(r.label) + "</a>" + (r.y && r.label.indexOf(r.y) < 0 ? ", " + esc(r.y) : "") + "</li>"; }).join("") + "</ol>" +
      '<p class="ms__n">' + esc(W.checked) + " " + esc(new Date(m.d + "T00:00:00Z").toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" })) + ". Common Shade, " + esc(D.site.replace(/^https?:\/\//, "")) + "/plan/</p>";
  }
  function text(m) {
    var W = D.words, L = [(m.set + (m.place ? " in " + m.place : "")).toUpperCase(), W.title + ". " + W.draft + ", " + m.day, ""], n = function (r) { return r.length ? " [" + r.join(", ") + "]" : ""; };
    L.push((W.file + " " + (m.place || "this place")).toUpperCase()); if (m.facts.length) m.facts.forEach(function (x) { L.push("- " + x[0] + ": " + x[1] + n(x[2])); }); else L.push(W.none);
    L.push("", W.measures.toUpperCase(), W.mNote); m.ms.forEach(function (x, i) { L.push((i + 1) + ". " + x.s, "   " + W.cols[1] + ": " + x.f + n([x.r]), "   " + W.cols[2] + ": " + x.c, "   " + W.cols[3] + ": " + x.l, "   " + W.cols[4] + ": " + x.a); });
    L.push("", W.decide.toUpperCase()); W.rows.forEach(function (x) { L.push("- " + x + ": ________"); });
    L.push("", W.ill.toUpperCase(), W.illP); W.illRows.forEach(function (x) { L.push("- " + x + ": ________"); });
    L.push("", W.agenda.toUpperCase()); W.steps.forEach(function (x) { L.push("- " + x[0] + ": " + x[1]); });
    L.push("", W.limits.toUpperCase(), W.limit, "", W.src.toUpperCase()); m.refs.forEach(function (r, i) { L.push("[" + (i + 1) + "] " + r.label + ". " + r.url); });
    L.push("", "Common Shade, " + D.site + "/plan/"); return L.join("\n");
  }
  f.addEventListener("submit", function (e) {
    e.preventDefault(); var b = f.querySelector("button"), W0 = st.textContent; b.disabled = true; if (!D) st.textContent = "Making the page…";
    (D ? Promise.resolve(D) : fetch("/plan/meeting-sheet.json", { credentials: "same-origin" }).then(function (r) { if (!r.ok) throw new Error("status " + r.status); return r.json(); })).then(function (d) {
      if (!d || d.format !== "common-shade-meeting-sheet") throw new Error("format"); D = d; now = model(); var W = D.words;
      out.innerHTML = '<div class="ms__sheet">' + html(now) + '</div><p class="ms__btns"><button type="button" class="btn btn--cta" data-ms="print">' + esc(W.print) + '</button> <button type="button" class="btn btn--ghost" data-ms="copy">' + esc(W.copy) + '</button> <button type="button" class="btn btn--ghost" data-ms="plan">' + esc(W.more) + '</button></p><p class="ms__s" role="status"></p>';
      out.hidden = false; st.textContent = W.priv; out.scrollIntoView({ block: "start" }); out.focus({ preventScroll: true });
    }).catch(function () { st.textContent = "The page could not be made just now. Check the connection and press the button again."; }).then(function () { b.disabled = false; });
  });
  out.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest("[data-ms]"); if (!b || !now) return; var a = b.getAttribute("data-ms"), s = out.querySelector(".ms__s"), W = D.words;
    if (a === "copy") (window.CSCopy ? CSCopy(text(now)) : Promise.reject()).then(function () { s.textContent = W.copied; }, function () { s.textContent = W.nocopy; });
    if (a === "plan") { var p = $("plan-place"); if (p) { if (!p.value && now.place) { p.value = now.place; p.dispatchEvent(new Event("input", { bubbles: true })); p.dispatchEvent(new Event("change", { bubbles: true })); } p.scrollIntoView({ block: "center" }); p.focus({ preventScroll: true }); } }
    if (a === "print") {
      var w = document.createElement("div"), r = document.documentElement; w.id = "cp-print"; w.className = "ms-print"; w.innerHTML = html(now); document.body.appendChild(w); r.classList.add("cp-printing");
      var done = function () { r.classList.remove("cp-printing"); w.remove(); window.removeEventListener("afterprint", done); }; window.addEventListener("afterprint", done); window.print();
    }
  });
})();
