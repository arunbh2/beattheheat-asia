/* Common Shade: the filter bar on /evidence-map/. It narrows the cycle rows to studies from South and Southeast Asia
   and to one kind of study, and the "stronger evidence, little funding traced" rows to the actions flagged that way,
   says what is shown in a live region, and downloads the studies on screen as CSV or BibTeX from
   /evidence-map/studies.json (built with the page). Choices stay in the address. Without a script every study shows and
   the full files are linked under the key. */
(function () {
  "use strict";
  var form = document.getElementById("evm-filter");
  if (!form || !window.URLSearchParams) return;
  var rows = [].slice.call(document.querySelectorAll(".evm-row")), fly = [].slice.call(document.querySelectorAll(".evm-fly-r"));
  var count = form.querySelector(".evm-count"), all = 0;
  rows.forEach(function (r) { all += r.querySelectorAll(".evm-studies li").length; });
  form.hidden = false;

  function read() { var p = new URLSearchParams(location.search); return { asia: p.get("asia") === "1", g: p.get("kind") || "", gap: p.get("gap") === "1" }; }
  function toForm(s) {
    form.elements.asia.checked = s.asia; form.elements.gap.checked = s.gap;
    form.elements.g.value = [].some.call(form.elements.g.options, function (o) { return o.value === s.g; }) ? s.g : "";
  }
  function write(s) {
    var p = new URLSearchParams(location.search);
    ["asia", "kind", "gap"].forEach(function (k) { p.delete(k); });
    if (s.asia) p.set("asia", "1"); if (s.g) p.set("kind", s.g); if (s.gap) p.set("gap", "1");
    var q = p.toString(); history.replaceState(null, "", location.pathname + (q ? "?" + q : "") + location.hash);
  }
  var fits = function (el, s) { return (!s.asia || el.getAttribute("data-asia") === "1") && (!s.g || el.getAttribute("data-g") === s.g); };
  function apply(s) {
    var n = 0, cyc = 0;
    rows.forEach(function (r) {
      var k = 0;
      [].forEach.call(r.querySelectorAll(".evm-studies li"), function (li) { var ok = fits(li, s); li.hidden = !ok; if (ok) k++; });
      [].forEach.call(r.querySelectorAll(".evm-sqs .evm-sq"), function (i) { i.hidden = !fits(i, s); });
      r.hidden = !k; n += k; if (k) cyc++;
      // the cycle's line counts what is shown: "N of M studies" and the peer-reviewed and regional studies among them
      var meta = r.querySelector(".evm-meta"), m = meta ? +meta.getAttribute("data-n") : 0;
      if (meta) {
        var shownLi = [].filter.call(r.querySelectorAll(".evm-studies li"), function (li) { return !li.hidden; });
        var peer = shownLi.filter(function (li) { return li.getAttribute("data-g") === "peer"; }).length,
            reg = shownLi.filter(function (li) { return li.getAttribute("data-asia") === "1"; }).length;
        meta.textContent = ((s.asia || s.g) ? k + " of " + m + " " + (m === 1 ? "study" : "studies") : m + " " + (m === 1 ? "study" : "studies")) +
          " · " + peer + " peer-reviewed · " + reg + " from the region";
      }
    });
    var g = 0; fly.forEach(function (f) { var ok = !s.gap || f.hasAttribute("data-gap"); f.hidden = !ok; if (ok && f.hasAttribute("data-gap")) g++; });
    var filtered = s.asia || s.g;
    count.textContent = (filtered ? n + " of " + all + " study listings shown, in " + cyc + " of " + rows.length + " cycles." : "All " + all + " study listings shown, in " + rows.length + " cycles.") +
      (n === 0 ? " No study matches these choices; clear one to see more." : "") +
      (s.gap ? " Below, only the " + g + " actions with stronger evidence and little funding traced." : "");
  }
  function go() { var s = { asia: form.elements.asia.checked, g: form.elements.g.value, gap: form.elements.gap.checked }; write(s); apply(s); }
  form.addEventListener("change", go);

  // downloads of the studies on screen: the rows come from studies.json, so a download matches the built data
  var data = null;
  function getData(done) {
    if (data) { done(data); return; }
    fetch("/evidence-map/studies.json").then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(function (j) { data = j; done(j); })
      .catch(function () { count.textContent = "The download could not be prepared: check the connection and try again, or use the full files linked below."; });
  }
  function save(name, text, type) {
    var a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([text], { type: type })); a.download = name;
    document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  }
  form.addEventListener("click", function (ev) {
    var b = ev.target.closest("[data-dl]"); if (!b) return;
    var s = read(), kind = b.getAttribute("data-dl");
    getData(function (j) {
      var pick = j.studies.filter(function (r) { return (!s.asia || r.from_region === "yes") && (!s.g || r.grade === s.g); });
      if (!pick.length) { count.textContent = "No study matches these choices, so there is nothing to download."; return; }
      var day = new Date().toISOString().slice(0, 10), name = "common-shade-evidence-map-" + day;
      if (kind === "bib") {
        var seen = {}, out = pick.filter(function (r) { var k = r.bib.split(",")[0]; if (seen[k]) return false; seen[k] = 1; return true; });
        save(name + ".bib", "% Common Shade evidence map: studies shown at " + location.href + " (" + day + "). CC BY 4.0.\n\n" + out.map(function (r) { return r.bib; }).join("\n\n") + "\n", "application/x-bibtex;charset=utf-8");
        count.textContent = "Downloaded " + out.length + " studies as BibTeX.";
      } else {
        var cell = function (v) { v = String(v == null ? "" : v); return /[",\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; };
        save(name + ".csv", [j.fields.join(",")].concat(pick.map(function (r) { return j.fields.map(function (f) { return cell(r[f]); }).join(","); })).join("\n") + "\n", "text/csv;charset=utf-8");
        count.textContent = "Downloaded " + pick.length + " study listings as CSV.";
      }
    });
  });

  var start = read(); toForm(start); apply(start);
})();
