// Page script for the private taxonomy previews (Phase 6.0, Prompt 05). Code only: the words and data come from the
// preview's data.js (window.TXP). Reads the shared cores; sends nothing over the network and puts nothing the reader
// typed into the address. Storage is opt-in, wrapped so a blocked store leaves the page working.
(function () {
  "use strict";
  var D = window.TXP, main = document.getElementById("main");
  if (!D || !main) return;
  var page = main.getAttribute("data-page"), W = D.words;
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var by = {}; D.concepts.forEach(function (c) { by[c.id] = c; });
  var file = function (id) { return id.replace(/[^A-Za-z0-9-]/g, "_") + ".html"; };
  var cpage = function (id, up) { return D.conceptBase ? D.conceptBase + id + "/" : (up || "../") + "explore/c/" + file(id); };
  var clink = function (id) { return D.conceptBase ? D.conceptBase + id + "/" : "c/" + file(id); };
  var store = (function () { try { var s = window.localStorage, k = "cs-tx-probe"; s.setItem(k, "1"); s.removeItem(k); return s; } catch (e) { return null; } }());
  var keepKey = function (name) { return "cs-tx-" + name + "-" + D.mode + "-v1"; };
  var load = function (name) { if (!store) return null; try { var v = store.getItem(keepKey(name)); return v ? JSON.parse(v) : null; } catch (e) { return null; } };
  var save = function (name, v, on) { if (!store) return false; try { if (on) store.setItem(keepKey(name), JSON.stringify(v)); else store.removeItem(keepKey(name)); return true; } catch (e) { return false; } };
  var download = function (name, type, text) {
    var a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([text], { type: type })); a.download = name;
    document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 0);
  };
  var readFile = function (input, done) {
    var f = input.files && input.files[0]; if (!f) return;
    if (f.size > 100000) { done(null, "The file is larger than 100 KB."); return; }
    var r = new FileReader(); r.onload = function () { done(String(r.result)); }; r.onerror = function () { done(null, "The file could not be read."); }; r.readAsText(f);
  };
  var facetOptions = function (d, chosen) {
    return D.concepts.filter(function (c) { return c.d === d; }).sort(function (a, b) { return a.l.localeCompare(b.l); })
      .map(function (c) { return '<option value="' + c.id + '"' + (c.id === chosen ? " selected" : "") + ">" + esc(c.l) + "</option>"; }).join("");
  };
  var keepBox = function (id) {
    return '<p class="row"><label><input type="checkbox" id="' + id + '"> Keep this in this browser</label>' +
      (store ? "" : '<span class="sec">This browser is not keeping anything, so the page works for this visit only.</span>') + "</p>";
  };

  // ---------- explore: search the approved vocabulary ----------
  if (page === "explore" && window.CS_TAXSEARCH) {
    var IX = CS_TAXSEARCH.build(D.ix), q = $("#xq"), out = $("#xr"), xs = $("#xs");
    if (xs) xs.hidden = false; // the public page keeps the search form hidden until this script can answer it
    var run = function () {
      var v = q.value.trim(); if (!v) { out.innerHTML = ""; return; }
      var r = CS_TAXSEARCH.search(IX, v), h = "";
      if (r.concepts.length) h += "<ul>" + r.concepts.slice(0, 12).map(function (c) { return '<li><a href="' + clink(c.id) + '">' + esc(c.label) + '</a> <span class="sec">(' + esc(W.FACETS[by[c.id].d].name) + "; " + esc(c.matched) + ")</span></li>"; }).join("") + "</ul>";
      (r.qualified || []).filter(function (x) { return !x.frame; }).forEach(function (x) { h += '<p class="sec">' + esc(x.matched) + "</p>"; });
      (r.leftOut || []).forEach(function (x) { h += '<p class="sec">Left out of the matches: <a href="' + clink(x.id) + '">' + esc(x.label) + "</a> (" + esc(x.matched) + ").</p>"; });
      if (r.frame) {
        // the question names what a lender, insurer or investor holds: say what is missing, then offer the senses held
        h += '<div class="note note--limit" id="xgap"><span class="lab">Not in the vocabulary yet</span><p>' + esc(r.mode === "abstain" ? r.reason : "Part of your question is about the risk or exposure of what a lender, insurer or investor holds (\u201c" + r.frame.phrase + "\u201d). The approved vocabulary has no term for that part.") + "</p>";
        if (r.clarify && r.clarify.length) h += "<p>Did you mean one of these instead? Each is a different sense from your question:</p><ul>" + r.clarify.map(function (g) { return "<li>" + esc(W.FACETS[g.dimension].name) + ": " + g.concepts.slice(0, 4).map(function (c) { return '<a href="' + clink(c.id) + '">' + esc(c.label) + "</a>"; }).join(", ") + "</li>"; }).join("") + "</ul>";
        if (r.related && r.related.length) h += '<p class="sec">Related terms, not a match: ' + r.related.slice(0, 6).map(function (c) { return '<a href="' + clink(c.id) + '">' + esc(c.label) + "</a>"; }).join(", ") + ".</p>";
        h += "</div>";
      }
      if (r.ambiguous && r.ambiguous.length) h += '<p class="sec">This word has more than one meaning here. Choose the one you mean from the list.</p>';
      if (!r.concepts.length && !r.frame) h += '<p class="sec">No term matches. ' + esc(r.reason || "") + " Try a shorter word, or start from one of the ways in below." + (D.edition === "public" ? " No match means the vocabulary has no term for those words yet; it is different from no evidence." : "") + "</p>";
      out.innerHTML = h;
    };
    q.addEventListener("input", run); $("#xs").addEventListener("reset", function () { setTimeout(run, 0); });
  }

  // ---------- classify a project ----------
  if (page === "classify" && window.CS_TXCLASSIFY) (function () {
    var C = CS_TXCLASSIFY, P = C.phrases(D.concepts), app = $("#app"), known = {}; D.concepts.forEach(function (c) { known[c.id] = true; });
    var labels = {}; D.concepts.forEach(function (c) { labels[c.id] = c.l; });
    var kept = load("profile"), keep = !!kept, prof = kept && C.validate(kept, known).ok ? C.validate(kept, known).profile : C.blank(), sugg = [], poss = [], clar = [], lang = null;
    var EXAMPLE = "A municipality is considering shaded stalls and shared water points in three markets.";
    app.innerHTML =
      '<form id="cf" onsubmit="return false"><label for="ct">Name of the project</label><input id="ct" maxlength="200" style="width:100%">' +
      '<p><label for="cx">Describe the project in your own words</label><textarea id="cx" maxlength="4000" aria-describedby="cxh"></textarea><span id="cxh" class="sec">For example: \u201c' + esc(EXAMPLE) + '\u201d (an example, not a real project). People, places and incomes are never guessed from your words. Suggestions read English words only in this edition; text in Hindi, Marathi, Tamil or another language is not read, so choose terms field by field below.</span></p>' +
      '<div class="row"><button type="button" class="pri" id="cs">Suggest terms from my words</button><button type="button" id="ce">Use the example</button></div></form>' +
      '<section aria-labelledby="sh"><h2 id="sh">Suggestions</h2><div id="sl" aria-live="polite"><p class="sec">No suggestions yet.</p></div></section>' +
      '<section aria-labelledby="fh"><h2 id="fh">The profile, field by field</h2><p class="sec">Three fields are open; the rest are folded. Each term can be removed.</p><div id="fc" aria-live="polite"></div><div id="fl"></div></section>' +
      '<section aria-labelledby="mh"><h2 id="mh">Measured results</h2><p class="sec">Intended outcomes are above. A measured result needs the source that measured it.</p><div class="row"><select id="mc" aria-label="Outcome measured">' + facetOptions("T14") + '</select><input id="ms" maxlength="300" placeholder="Source that measured it" aria-label="Source that measured it"><button type="button" id="ma">Add measured result</button></div><ul id="ml"></ul></section>' +
      '<section aria-labelledby="oh"><h2 id="oh">What might we be overlooking?</h2><ul id="ol"></ul></section>' +
      '<section aria-labelledby="gh"><h2 id="gh">Evidence and information gaps</h2><div id="gl"></div></section>' +
      '<section aria-labelledby="eh" class="noprint"><h2 id="eh">Keep, print and share</h2><label for="cn">Notes and summary (editable)</label><textarea id="cn" maxlength="600"></textarea>' +
      keepBox("ck") + '<div class="row"><button type="button" id="dj">Download JSON</button><button type="button" id="dc">Download CSV</button><button type="button" onclick="print()">Print the profile</button><label class="btnx">Open a saved profile <input type="file" id="di" accept="application/json,.json" class="sr"></label><button type="button" id="dx">Clear everything</button></div><p id="dm" class="sec" aria-live="polite"></p></section>' +
      '<section aria-labelledby="rh"><h2 id="rh">Where to go next</h2><ul><li><a href="/solutions/">Solutions library</a></li><li><a href="/plan/investment/">Assess a heat investment</a></li><li><a href="/fund/heat-finance-lab/">Heat Finance Lab</a></li><li><a href="/heat-tools/">Heat Tool Finder</a></li></ul></section>';
    var persist = function () { prof.title = $("#ct").value; prof.text = $("#cx").value; prof.notes = $("#cn").value; save("profile", prof, keep); };
    var render = function () {
      $("#ct").value = prof.title; $("#cx").value = prof.text; $("#cn").value = prof.notes; $("#ck").checked = keep;
      $("#fl").innerHTML = C.FIELDS.map(function (f, i) {
        var rows = prof.fields[f.id];
        return "<details" + (i < 3 || rows.length ? " open" : "") + '><summary>' + esc(f.label) + " (" + rows.length + ")</summary>" +
          (rows.length ? "<ul>" + rows.map(function (r) { return '<li><a href="' + cpage(r.concept) + '">' + esc(labels[r.concept]) + '</a> <span class="sec">(' + esc(r.origin) + (r.phrase ? ": your words \u201c" + esc(r.phrase) + "\u201d" : "") + (r.status ? "; " + esc((C.STATUS_NAME[r.status] || r.status).toLowerCase()) + " in your words" : "") + ')</span> <button type="button" data-rm="' + f.id + "|" + r.concept + '" aria-label="Remove ' + esc(labels[r.concept]) + '">Remove</button></li>'; }).join("") + "</ul>" : '<p class="sec">Nothing chosen.</p>') +
          '<div class="row"><select aria-label="Add a term to ' + esc(f.label) + '" data-pick="' + f.id + '"><option value="">Add a term\u2026</option>' + facetOptions(f.facet) + "</select></div>" +
          (C.SENSITIVE[f.facet] ? '<p class="sec">Only what you state. Nothing here is inferred from a place or a name.</p>' : "") + "</details>";
      }).join("");
      var cx = C.contradictions(prof, P);
      $("#fc").innerHTML = !cx.length ? "" : '<div class="note note--limit"><span class="lab">To check: your words and your choices differ</span><ul>' + cx.map(function (x) { return "<li><strong>" + esc(labels[x.concept]) + "</strong>: " + esc(x.why) + (x.clause ? ' <span class="sec">(your ' + esc(x.where) + ": \u201c" + esc(x.clause) + "\u201d)</span>" : "") + "</li>"; }).join("") + '</ul><p class="sec">Your choices are kept as they are. Remove a term, or change your words, if one of them is not what you mean.</p></div>';
      $("#ml").innerHTML = prof.measured.map(function (m, i) { return "<li>" + esc(labels[m.concept]) + ' <span class="sec">(measured; source: ' + esc(m.source) + ')</span> <button type="button" data-mrm="' + i + '">Remove</button></li>'; }).join("") || '<li class="sec">None recorded.</li>';
      $("#ol").innerHTML = C.overlooked(prof).map(function (o) { return "<li>" + esc(o.q) + (o.why ? '<br><span class="sec">' + esc(o.why) + "</span>" : '<br><span class="sec">Something is recorded; check that it answers this.</span>') + "</li>"; }).join("");
      var chosen = []; C.FIELDS.forEach(function (f) { prof.fields[f.id].forEach(function (r) { chosen.push(r.concept); }); });
      var withS = chosen.filter(function (id) { return (D.statements || []).some(function (s) { return s.subject === id || s.object === id; }); });
      $("#gl").innerHTML = !chosen.length ? '<p class="sec">Choose terms to see what is documented about them.</p>' :
        "<p>" + withS.length + " of " + chosen.length + " chosen terms have a documented statement in this " + (D.edition === "public" ? "edition" : "preview") + (D.edition === "public" ? " (this edition defines terms and links no findings to them yet, so every term reads \u201cnot yet documented\u201d)." : D.mode !== "dev" ? " (none have been reviewed yet, so every term reads \u201cnot yet documented\u201d)." : " (fictional).") + "</p><ul>" +
        chosen.map(function (id) { return '<li><a href="' + cpage(id) + '">' + esc(labels[id]) + "</a>: " + (withS.indexOf(id) >= 0 ? "statements to read" : esc(W.EMPTY)) + "</li>"; }).join("") + "</ul>";
      persist();
    };
    var showSugg = function () {
      var has = function (id) { return C.FIELDS.some(function (f) { return prof.fields[f.id].some(function (r) { return r.concept === id; }); }); };
      var ph = poss.map(function (g, gi) { var ts = g.terms.filter(function (x) { return !has(x.concept); }); return !ts.length ? "" : '<li class="card"><strong>\u201c' + esc(g.word) + '\u201d</strong><br><span class="sec">' + esc(g.why) + '</span><ul class="chips">' + ts.map(function (x) { return '<li><button type="button" data-pacc="' + gi + "|" + x.concept + '">Choose ' + esc(x.label) + '</button></li>'; }).join("") + "</ul>" + (g.more ? '<p class="sec">' + g.more + " more terms share this word; find them field by field below.</p>" : "") + "</li>"; }).join("");
      var possHtml = ph ? '<h3>Possible terms (a word in common, not a match)</h3><ul>' + ph + "</ul>" : "";
      var lg = lang && lang.unread.length ? '<p class="sec" data-lang-limit>Your text includes ' + esc(lang.unread.join(" and ")) + (lang.mixed ? ". Only its English words were read; the rest was not read at all." : ", which this edition does not read.") + " That is a limit of this tool, not a finding that no term fits: choose terms field by field below.</p>" : "";
      $("#sl").innerHTML = lg + (!sugg.length ? (lang && lang.onlyUnread ? "" : '<p class="sec">No term in the vocabulary is spelled out by your words.' + (ph ? " Some share a word with your text:" : " Choose terms field by field below.") + "</p>") :
        "<ul>" + sugg.map(function (s, i) {
          var f = C.FIELDS.filter(function (x) { return x.id === s.field; })[0];
          return '<li class="card"><strong>' + esc(s.label) + '</strong> <span class="sec">for ' + esc(f.label.toLowerCase()) + " (from your " + esc(s.where || "description") + ")</span><br>" + esc(s.why) + '<br><span class="sec">' + esc(s.statusSay) + "</span>" + (s.needs ? '<br><span class="sec">' + esc(s.needs) + "</span>" : "") +
            '<div class="row"><button type="button" data-acc="' + i + '">Accept</button><label>Or choose another <select data-ed="' + i + '"><option value="">\u2026</option>' + facetOptions(s.facet) + '</select></label><button type="button" data-rej="' + i + '">Reject</button></div></li>';
        }).join("") + "</ul>") + possHtml +
        (clar.length ? '<h3>To clarify (not suggested)</h3><ul>' + clar.map(function (c) { return '<li class="card"><strong>' + esc(c.label) + "</strong><br>" + esc(c.statusSay) + '<br><span class="sec">Your ' + esc(c.where) + ": \u201c" + esc(c.clause) + '\u201d</span><br><span class="sec">If it is part of the project after all, choose it field by field below.</span></li>'; }).join("") + "</ul>" : "");
    };
    $("#cs").addEventListener("click", function () {
      persist(); var an = C.analyse(prof.title, prof.text, P); sugg = an.positive.filter(function (s) { return !prof.fields[s.field].some(function (r) { return r.concept === s.concept; }); }); poss = an.possible; clar = an.clarify; lang = an.language; showSugg(); render();
    });
    $("#ce").addEventListener("click", function () { $("#cx").value = EXAMPLE; persist(); $("#cs").click(); });
    ["#ct", "#cx", "#cn"].forEach(function (s) { $(s).addEventListener("input", persist); });
    $("#ck").addEventListener("change", function () { keep = this.checked; persist(); $("#dm").textContent = keep ? (store ? "Kept in this browser until you clear it." : "This browser is not keeping anything.") : "Not kept: it goes when you close the page."; });
    app.addEventListener("click", function (e) {
      var t = e.target, v;
      if ((v = t.getAttribute("data-acc")) != null) { var s = sugg[+v]; C.add(prof, s.field, s.concept, "suggested", s.phrase, s.status); sugg.splice(+v, 1); showSugg(); render(); }
      else if ((v = t.getAttribute("data-rej")) != null) { sugg.splice(+v, 1); showSugg(); $("#sl").focus && $("#sh").focus(); }
      else if ((v = t.getAttribute("data-pacc")) != null) { var pp = v.split("|"), g = poss[+pp[0]], x = g.terms.filter(function (y) { return y.concept === pp[1]; })[0]; C.add(prof, x.field, x.concept, "chosen", g.word, g.status); showSugg(); render(); }
      else if ((v = t.getAttribute("data-rm")) != null) { var p = v.split("|"); C.remove(prof, p[0], p[1]); render(); }
      else if ((v = t.getAttribute("data-mrm")) != null) { prof.measured.splice(+v, 1); render(); }
    });
    app.addEventListener("change", function (e) {
      var t = e.target, v;
      if ((v = t.getAttribute("data-pick")) != null && t.value) { C.add(prof, v, t.value, "chosen"); render(); }
      else if ((v = t.getAttribute("data-ed")) != null && t.value) { var s = sugg[+v]; C.add(prof, s.field, t.value, "edited", s.phrase, s.status); sugg.splice(+v, 1); showSugg(); render(); }
    });
    $("#ma").addEventListener("click", function () { var src = $("#ms").value.trim(); if (!src) { $("#ms").focus(); $("#dm").textContent = "A measured result needs the source that measured it."; return; } prof.measured.push({ concept: $("#mc").value, source: src.slice(0, 300) }); $("#ms").value = ""; render(); });
    $("#dj").addEventListener("click", function () { persist(); download(C.filename(prof, "json"), "application/json", C.json(prof)); });
    $("#dc").addEventListener("click", function () { persist(); download(C.filename(prof, "csv"), "text/csv", C.csv(prof, labels)); });
    $("#di").addEventListener("change", function () {
      readFile(this, function (text, err) {
        var r = err ? { ok: false, errors: [err] } : C.validate(text, known);
        if (!r.ok) { $("#dm").textContent = r.errors.join(" "); return; }
        prof = r.profile; sugg = []; poss = []; clar = []; showSugg(); render(); $("#dm").textContent = "Profile opened." + (r.dropped ? " " + r.dropped + " entries were not recognised and were left out." : "");
      }); this.value = "";
    });
    $("#dx").addEventListener("click", function () { prof = C.blank(); sugg = []; poss = []; clar = []; keep = false; save("profile", null, false); showSugg(); render(); $("#dm").textContent = "Cleared."; });
    render();
  }());

  // ---------- examine a heat investment ----------
  if (page === "invest" && window.CS_TXFIN) (function () {
    var F = CS_TXFIN, app = $("#app"), kept = load("screen"), keep = !!kept;
    var s = kept && F.validate(kept).ok ? F.validate(kept).screen : F.blank();
    var opt = function (o, v) { return Object.keys(o).map(function (k) { return '<option value="' + k + '"' + (k === v ? " selected" : "") + ">" + esc(o[k].label || o[k]) + "</option>"; }).join(""); };
    var qBlock = function (q, i) {
      var a = s.answers[q.id];
      return "<fieldset" + ' data-q="' + q.id + '"><legend>' + (i + 1) + ". " + esc(q.q) + '</legend><div class="row" role="radiogroup" aria-label="Answer">' +
        Object.keys(F.VALUES).map(function (k) { return '<label><input type="radio" name="' + q.id + '" value="' + k + '"' + (a.value === k ? " checked" : "") + "> " + esc(F.VALUES[k]) + "</label>"; }).join("") + "</div>" +
        "<details" + (a.evidence || a.reason ? " open" : "") + "><summary>Reason, evidence and next step</summary>" +
        '<label>Reason <input data-k="reason" maxlength="400" style="width:100%"></label><label>Evidence <textarea data-k="evidence" maxlength="1200"></textarea></label>' +
        '<div class="row"><label>It rests on <select data-k="basis"><option value="assertion">my own reading (proposed)</option><option value="source">a source</option></select></label><label>Source <input data-k="source" maxlength="400"></label></div>' +
        '<label>Scope <input data-k="scope" maxlength="400" style="width:100%"></label><label>Outstanding action <input data-k="action" maxlength="400" style="width:100%"></label></details></fieldset>';
    };
    app.innerHTML = '<form id="ff" onsubmit="return false">' +
      '<div class="grid2"><label>The proposition <input data-top="proposition" maxlength="300" style="width:100%"></label><label>Where <input data-top="location" maxlength="300" style="width:100%"></label><label>Stage <input data-top="stage" maxlength="300" style="width:100%"></label><label>Who it is for, as you would state it <input data-top="population" maxlength="300" style="width:100%"></label></div>' +
      '<label>How it protects people <select id="fp">' + opt(F.PATHWAYS, s.pathway) + "</select></label>" +
      "<h2>Ten questions</h2>" + F.QUESTIONS.map(qBlock).join("") +
      '<fieldset><legend>Two harms to check</legend><label><input type="checkbox" id="hw"> Water is already scarce where this would run</label><br><label><input type="checkbox" id="ht"> It could move cost, heat or work onto someone else</label></fieldset>' +
      '<details><summary>Money, kind by kind (never added together)</summary>' + F.MONEY.map(function (m) { return '<div class="row" data-m="' + m.id + '"><span style="min-width:10rem">' + esc(m.label) + '</span><input data-mk="amount" inputmode="decimal" aria-label="' + esc(m.label) + ' amount" maxlength="40"><input data-mk="currency" aria-label="' + esc(m.label) + ' currency" maxlength="12" size="6"><select data-mk="basis" aria-label="' + esc(m.label) + ' basis"><option value="assertion">proposed</option><option value="source">from a source</option></select></div>'; }).join("") + "</details></form>" +
      '<section aria-labelledby="rh"><h2 id="rh" tabindex="-1">What the answers show</h2><div id="fr" aria-live="polite"></div></section>' +
      '<section aria-labelledby="ih"><h2 id="ih">Read beside India\u2019s Climate Finance Taxonomy</h2><div id="fi"></div></section>' +
      '<section class="noprint"><h2>Keep, print and share</h2>' + keepBox("fk") + '<div class="row"><button type="button" id="fm">Download the note (Markdown)</button><button type="button" id="fj">Download JSON</button><button type="button" onclick="print()">Print</button><label class="btnx">Open a saved screen <input type="file" id="fo" accept="application/json,.json" class="sr"></label><button type="button" id="fx">Clear everything</button></div><p id="fmsg" class="sec" aria-live="polite"></p></section>';
    var fill = function () {
      $$("[data-top]").forEach(function (x) { x.value = s[x.getAttribute("data-top")]; });
      F.QUESTIONS.forEach(function (q) { var fs = $('[data-q="' + q.id + '"]'); $$("[data-k]", fs).forEach(function (x) { x.value = s.answers[q.id][x.getAttribute("data-k")]; }); $$("input[type=radio]", fs).forEach(function (x) { x.checked = x.value === s.answers[q.id].value; }); });
      F.MONEY.forEach(function (m) { var r = $('[data-m="' + m.id + '"]'); $$("[data-mk]", r).forEach(function (x) { x.value = s.money[m.id][x.getAttribute("data-mk")]; }); });
      $("#fp").value = s.pathway; $("#hw").checked = s.harms.waterConstrained; $("#ht").checked = s.harms.transfersBurden; $("#fk").checked = keep;
    };
    var read = function () {
      $$("[data-top]").forEach(function (x) { s[x.getAttribute("data-top")] = x.value; });
      F.QUESTIONS.forEach(function (q) { var fs = $('[data-q="' + q.id + '"]'), a = s.answers[q.id]; $$("[data-k]", fs).forEach(function (x) { a[x.getAttribute("data-k")] = x.value; }); var c = $("input[type=radio]:checked", fs); a.value = c ? c.value : "unknown"; });
      F.MONEY.forEach(function (m) { var r = $('[data-m="' + m.id + '"]'); $$("[data-mk]", r).forEach(function (x) { s.money[m.id][x.getAttribute("data-mk")] = x.value; }); });
      s.pathway = $("#fp").value; s.harms.waterConstrained = $("#hw").checked; s.harms.transfersBurden = $("#ht").checked;
    };
    var show = function () {
      if (D.edition === "public" && F.checklist) {
        var c = F.checklist(s);
        $("#fr").innerHTML = '<div class="cs-card">' + (c.concerns.length ? '<div class="cs-note cs-note--watch"><p class="cs-note__label">Concerns to look at first</p><ul>' + c.concerns.map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + "</ul></div>" : "") +
          "<ul>" + Object.keys(c.STATES).map(function (k) { return "<li>" + esc(c.STATES[k]) + ": " + c.counts[k] + " of 10</li>"; }).join("") + "</ul>" +
          '<ol class="tx-check">' + c.rows.map(function (x) { return "<li><strong>" + esc(x.short) + "</strong>: " + esc(c.STATES[x.state]) + (x.action ? ' <span class="sec">Next: ' + esc(x.action) + "</span>" : "") + "</li>"; }).join("") + "</ol>" +
          c.flags.map(function (x) { return '<p class="sec">' + esc(x) + "</p>"; }).join("") +
          "<p><strong>Next verification.</strong> " + esc(c.next) + "</p>" +
          '<p class="sec">A self-assessment from your own answers. Not advice, not a rating, not a tier, not an eligibility or suitability finding and not a certification. Answers that rest on your own reading are marked proposed.</p></div>';
      } else {
      var n = F.note(s), r = n.assessment;
      $("#fr").innerHTML = '<div class="card"><p><span class="lab">Contribution</span><br><strong>' + esc(r.contributionLabel) + '</strong></p><p><span class="lab">Assurance</span><br><strong>' + esc(r.assuranceLabel) + "</strong></p>" +
        (r.concerns.length ? '<div class="note note--limit"><span class="lab">Concerns, read first</span><ul>' + r.concerns.map(function (c) { return "<li>" + esc(c) + "</li>"; }).join("") + "</ul></div>" : "") +
        (r.reasons.length ? "<p><strong>Why</strong></p><ul>" + r.reasons.map(function (c) { return "<li>" + esc(c) + "</li>"; }).join("") + "</ul>" : "") +
        r.flags.map(function (c) { return '<p class="sec">' + esc(c) + "</p>"; }).join("") +
        '<p class="sec">Decision support only. Not financial advice, not an eligibility finding and not a certification. Answers that rest on your own reading are marked proposed.</p></div>' +
        "<h3>The note</h3><p><strong>Claim.</strong> " + esc(n.claim) + "</p><p><strong>Strongest counterargument.</strong> " + esc(n.counterargument) + "</p><p><strong>Next verification.</strong> " + esc(n.next) + "</p>" +
        (n.money.length ? "<p><strong>Money, kind by kind.</strong> " + esc(n.moneyNote) + "</p><ul>" + n.money.map(function (m) { return "<li>" + esc(m.label) + ": " + esc(m.amount) + " " + esc(m.currency) + " (" + esc(m.basis) + ")</li>"; }).join("") + "</ul>" : "");
      }
      var I = F.icft(D.icft, s), fw = D.icft.framework;
      $("#fi").innerHTML = '<p class="sec">' + esc(fw.title) + ", " + esc(fw.authority) + ", published " + esc(fw.published) + " (" + esc(fw.version) + "; " + esc(fw.legalStatus) + '). <a href="' + esc(fw.url) + '">The framework</a>. No tier is assigned here: the official classification stays empty.</p>' +
        I.sections.map(function (sec) {
          var rows = sec.kind === "official" ? sec.rows.slice(0, 6) : sec.rows;
          return "<details" + (sec.kind === "official" || sec.kind === "harm" ? " open" : "") + "><summary>" + esc(sec.label) + " (" + sec.rows.length + ")</summary>" +
            (rows.length ? "<ul>" + rows.map(function (x) { return "<li>" + (sec.kind === "official" ? "Words located in the framework: \u201c" + esc(x.text) + "\u2026\u201d <span class=\"sec\">(" + esc(x.where) + ")</span>" : esc(x.text) + (x.status ? ' <span class="sec">(' + esc(x.status) + ")</span>" : "")) + "</li>"; }).join("") + "</ul>" + (sec.rows.length > rows.length ? '<p class="sec">' + (sec.rows.length - rows.length) + " more located passages.</p>" : "")
              : '<p class="sec">' + (sec.kind === "interpretation" || sec.kind === "unresolved" || sec.kind === "safeguard" ? (D.edition === "public" ? "Common Shade has published no reading of the framework for this yet." : D.mode !== "dev" ? "None reviewed yet. Drafts exist and are left out of this view." : "None in the fictional set.") : "None from your answers so far.") + "</p>") + "</details>";
        }).join("") +
        '<details><summary>Activity codes (NIC-2025 and ISIC Rev. 5)</summary><label>Find a code or activity <input type="search" id="fa" autocomplete="off"></label><ul id="fal"></ul><p class="sec">Codes and titles as printed in the official files. ' + (D.edition === "public" ? "This edition links no code to a heat protection." : "No Common Shade mapping from a code to a heat protection has been approved yet.") + '</p></details>';
      var fa = $("#fa"), fal = $("#fal"), list = function () { var v = fa.value.trim().toLowerCase(); fal.innerHTML = !v ? "" : D.icft.activities.filter(function (a) { return a.code.indexOf(v) === 0 || a.title.toLowerCase().indexOf(v) >= 0; }).slice(0, 20).map(function (a) { return "<li>" + esc(a.system) + " " + esc(a.code) + ": " + esc(a.title) + ' <span class="sec">(' + esc(a.at) + ")</span></li>"; }).join("") || '<li class="sec">No code matches.</li>'; };
      fa.addEventListener("input", list);
    };
    var update = function () { read(); save("screen", s, keep); show(); };
    $("#ff").addEventListener("input", update); $("#ff").addEventListener("change", update);
    $("#fk").addEventListener("change", function () { keep = this.checked; save("screen", s, keep); $("#fmsg").textContent = keep ? (store ? "Kept in this browser until you clear it." : "This browser is not keeping anything.") : "Not kept: it goes when you close the page."; });
    $("#fm").addEventListener("click", function () { read(); download(D.edition === "public" ? "heat-protection-checklist-v1.md" : "heat-protection-screen-v1.md", "text/markdown", D.edition === "public" ? F.checklistMarkdown(s) : F.markdown(s)); });
    $("#fj").addEventListener("click", function () { read(); download("heat-protection-screen-v1.json", "application/json", JSON.stringify(s, null, 1) + "\n"); });
    $("#fo").addEventListener("change", function () { readFile(this, function (text, err) { var r = err ? { ok: false, errors: [err] } : F.validate(text); if (!r.ok) { $("#fmsg").textContent = r.errors.join(" "); return; } s = r.screen; fill(); update(); $("#fmsg").textContent = "Screen opened."; }); this.value = ""; });
    $("#fx").addEventListener("click", function () { s = F.blank(); keep = false; save("screen", null, false); fill(); update(); $("#fmsg").textContent = "Cleared."; });
    fill(); show();
  }());

  // ---------- gaps ----------
  if (page === "gaps" && window.CS_TXGAPS && D.edition === "public") (function () {
    var G = CS_TXGAPS, app = $("#app"), known = {}, labels = {}; D.concepts.forEach(function (c) { known[c.id] = true; labels[c.id] = c.l; });
    var kept = load("question"), keep = !!kept, w = kept && G.wsValidate(kept, known).ok ? G.wsValidate(kept, known).worksheet : G.wsBlank();
    var field = function (f) { return '<fieldset><legend>' + esc(f.label) + '</legend><label for="w-' + f.id + '">In your words</label><input id="w-' + f.id + '" data-w="' + f.id + '" maxlength="400" style="width:100%" aria-describedby="h-' + f.id + '"><span id="h-' + f.id + '" class="sec">' + esc(f.hint) + '</span>' +
      '<label for="t-' + f.id + '">Or choose a term (optional)</label><select id="t-' + f.id + '" data-t="' + f.id + '"><option value="">No term chosen</option>' + facetOptions(f.facet) + "</select></fieldset>"; };
    var more = function (f) { return '<p><label for="w-' + f.id + '">' + esc(f.label) + '</label><textarea id="w-' + f.id + '" data-w="' + f.id + '" maxlength="400" aria-describedby="h-' + f.id + '"></textarea><span id="h-' + f.id + '" class="sec">' + esc(f.hint) + "</span></p>"; };
    app.innerHTML = '<form id="wf" onsubmit="return false"><h2>1. The question</h2>' + G.WS_FIELDS.map(field).join("") +
      '<section aria-labelledby="wqh"><h2 id="wqh">Your question</h2><p id="wq" class="tx-q" aria-live="polite"></p><p id="wqm" class="sec"></p></section>' +
      "<h2>2. How it could be answered</h2>" + G.WS_MORE.map(more).join("") + "</form>" +
      '<section class="noprint" aria-labelledby="wkh"><h2 id="wkh">Keep, print and share</h2>' + keepBox("wk") + '<div class="row"><button type="button" onclick="print()">Print the question</button><button type="button" id="wm">Download (Markdown)</button><button type="button" id="wj">Download JSON</button><label class="btnx">Open a saved question <input type="file" id="wo" accept="application/json,.json" class="sr"></label><button type="button" id="wx">Clear everything</button></div><p id="wmsg" class="sec" aria-live="polite"></p></section>' +
      '<section aria-labelledby="wlh"><h2 id="wlh">Terms in your question</h2><ul id="wl"></ul></section>';
    var fill = function () { $$("[data-w]").forEach(function (x) { x.value = w.words[x.getAttribute("data-w")] || ""; }); $$("[data-t]").forEach(function (x) { x.value = w.terms[x.getAttribute("data-t")] || ""; }); $("#wk").checked = keep; };
    var read = function () { $$("[data-w]").forEach(function (x) { w.words[x.getAttribute("data-w")] = x.value; }); $$("[data-t]").forEach(function (x) { w.terms[x.getAttribute("data-t")] = known[x.value] ? x.value : ""; }); };
    var show = function () {
      var q = G.wsQuestion(w, labels); $("#wq").textContent = q.text;
      $("#wqm").textContent = q.complete ? "Each part is stated. Print it or keep it for the next step." : "Still to state: " + q.missing.join(", ") + ".";
      var ts = G.WS_FIELDS.filter(function (f) { return w.terms[f.id]; });
      $("#wl").innerHTML = ts.length ? ts.map(function (f) { return '<li><a href="' + cpage(w.terms[f.id]) + '">' + esc(labels[w.terms[f.id]]) + '</a> <span class="sec">(' + esc(f.label.split(":")[0]) + ")</span></li>"; }).join("") : '<li class="sec">No term chosen. Words alone are enough for the question.</li>';
    };
    var update = function () { read(); save("question", w, keep); show(); };
    fill(); show();
    $("#wf").addEventListener("input", update); $("#wf").addEventListener("change", update);
    $("#wk").addEventListener("change", function () { keep = this.checked; save("question", w, keep); $("#wmsg").textContent = keep ? (store ? "Kept in this browser until you clear it." : "This browser is not keeping anything.") : "Not kept: it will be gone when you leave the page."; });
    $("#wm").addEventListener("click", function () { read(); download("evidence-question-v1.md", "text/markdown", G.wsMarkdown(w, labels)); });
    $("#wj").addEventListener("click", function () { read(); download("evidence-question-v1.json", "application/json", JSON.stringify(w, null, 1) + "\n"); });
    $("#wo").addEventListener("change", function () { readFile(this, function (text, err) { var r = err ? { ok: false, errors: [err] } : G.wsValidate(text, known); if (!r.ok) { $("#wmsg").textContent = r.errors.join(" "); return; } w = r.worksheet; fill(); update(); $("#wmsg").textContent = "Opened."; }); this.value = ""; });
    $("#wx").addEventListener("click", function () { w = G.wsBlank(); keep = false; save("question", null, false); fill(); show(); $("#wmsg").textContent = "Cleared."; });
  }());
  if (page === "gaps" && window.CS_TXGAPS && D.edition !== "public") (function () {
    var G = CS_TXGAPS, g = D.gaps, recs = g.records.slice();
    (g.counts || []).forEach(function (x) { for (var i = 0; i < x.n; i++) recs.push({ id: x.c + ":" + i, label: "", collection: x.c, kind: "", assessed: false, tags: [], measured: false }); });
    var P = G.prepare({ concepts: D.concepts, records: recs, coverage: g.coverage, absences: g.absences, na: g.na });
    var facets = {}; Object.keys(W.FACETS).forEach(function (k) { facets[k] = 1; });
    var app = $("#app"), q = G.parse(location.hash, P, facets);
    var fopt = function (v) { return Object.keys(W.FACETS).map(function (k) { return '<option value="' + k + '"' + (k === v ? " selected" : "") + ">" + esc(W.FACETS[k].name) + "</option>"; }).join(""); };
    var copt = function (v) { return '<option value="">No filter</option>' + Object.keys(W.FACETS).map(function (k) { return '<optgroup label="' + esc(W.FACETS[k].name) + '">' + facetOptions(k, v) + "</optgroup>"; }).join(""); };
    app.innerHTML = '<form id="gf" class="noprint" onsubmit="return false"><div class="grid2"><label>Rows <select name="a">' + fopt(q.a) + '</select></label><label>Columns <select name="b">' + fopt(q.b) + '</select></label><label>Only records with <select name="f">' + copt(q.filter) + '</select></label></div>' +
      '<p class="row"><label><input type="checkbox" name="x"' + (q.expand ? " checked" : "") + '> Count narrower terms too (a record tagged \u201cStreet vendors\u201d counts under \u201cInformal workers\u201d)</label></p><p class="row"><button type="button" id="gl">Copy a link to this view</button><span id="gm" class="sec" aria-live="polite"></span></p></form>' +
      '<div id="gt"></div><div id="gd" aria-live="polite"></div>';
    var draw = function () {
      var t = G.table(P, q), d = t.denominator;
      $("#gt").innerHTML = "<h2>" + esc(W.FACETS[q.a].name) + " by " + esc(W.FACETS[q.b].name.toLowerCase()) + "</h2>" +
        '<p class="sec">' + d.inView + " records in view" + (q.filter ? " (only those with " + esc(by[q.filter].l) + ")" : "") + "; " + d.assessed + " with reviewed terms; " + d.unassessed + " not yet assessed. Collections read: " + d.collectionsRead + " of " + d.collectionsTotal + ". " + esc(t.counted) + " " + esc(t.apart) + "</p>" +
        '<div class="w" role="region" aria-label="Gaps table" tabindex="0"><table><thead><tr><th scope="col">' + esc(W.FACETS[q.a].name) + "</th>" + t.cols.map(function (c) { return '<th scope="col">' + esc(c.l) + "</th>"; }).join("") + "</tr></thead><tbody>" +
        t.rows.map(function (r, i) { return '<tr><th scope="row">' + esc(r.l) + "</th>" + t.cells[i].map(function (x, j) { return '<td><button type="button" class="cell" data-c="' + i + "," + j + '"><span class="st st--' + x.state + '">' + esc(W.STATES[x.state].label) + "</span>" + (x.n ? " " + x.n : "") + "</button></td>"; }).join("") + "</tr>"; }).join("") + "</tbody></table></div>" +
        '<details><summary>What the seven states mean</summary><dl class="sec">' + Object.keys(W.STATES).map(function (k) { return "<dt>" + esc(W.STATES[k].label) + "</dt><dd>" + esc(W.STATES[k].say) + "</dd>"; }).join("") + "</dl></details>";
      $("#gt").__t = t; $("#gd").innerHTML = "";
    };
    var set = function () { var f = $("#gf"); q = { a: f.a.value, b: f.b.value, filter: f.f.value, expand: f.x.checked }; if (q.a === q.b) { q.b = q.a === "T09" ? "T04" : "T09"; f.b.value = q.b; } history.replaceState(null, "", G.share(q)); draw(); };
    $("#gf").addEventListener("change", set);
    $("#gl").addEventListener("click", function () { var u = location.href.split("#")[0] + G.share(q); (navigator.clipboard ? navigator.clipboard.writeText(u) : Promise.reject()).then(function () { $("#gm").textContent = "Link copied. It holds the view only, nothing you typed."; }, function () { $("#gm").textContent = u; }); });
    $("#gt").addEventListener("click", function (e) {
      var b = e.target.closest("[data-c]"); if (!b) return;
      var ij = b.getAttribute("data-c").split(","), t = $("#gt").__t, x = t.cells[+ij[0]][+ij[1]];
      $("#gd").innerHTML = '<div class="card" tabindex="-1" id="gdc"><h3>' + esc(by[x.row].l) + " and " + esc(by[x.col].l) + "</h3><p><strong>" + esc(W.STATES[x.state].label) + ".</strong> " + esc(W.STATES[x.state].say) + "</p>" +
        (x.records.length ? "<p>" + x.n + " records, each counted once:</p><ul>" + x.records.map(function (r) { return "<li>" + esc(r.label) + ' <span class="sec">(' + esc(r.collection) + ", " + esc(r.kind) + ")</span></li>"; }).join("") + "</ul>" : "") +
        (x.absence ? '<p class="sec">' + esc(x.absence.note || "") + " Source: " + esc(x.absence.source) + "</p>" : "") + "</div>";
      $("#gdc").focus();
    });
    window.addEventListener("hashchange", function () { q = G.parse(location.hash, P, facets); var f = $("#gf"); f.a.value = q.a; f.b.value = q.b; f.f.value = q.filter; f.x.checked = q.expand; draw(); });
    draw();
  }());
}());
