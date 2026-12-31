/* Plan a response: options from the solutions library, reviewed before they change the plan (Phase 3, December 2026).
   - #review-solutions?city=&loop=&ids=a,b&library=b  (up to three ids; library= marks the ones chosen outside a city
     view). The fragment is parsed safely, validated against /solutions/city-options.json, shown as "Review what will
     change", applied once as a change set computed from a copy of the plan, then consumed with replaceState.
   - Saved links live in the plan itself (bth-plan-v1, additive fields): cityId and solutionLinks [{solutionId, leverId,
     origin, originCityId, loopIds, question, localNote, title}]. script.js keeps only their shape (normalisePlan).
   - Step 2 shows link counts, step 3 "How we might do this", the summary "Decisions still open" and the meeting brief.
   Nothing is sent anywhere: the manifest is a same-origin file, and the plan stays in this browser or in files the
   reader saves. */
(function () {
  "use strict";
  var P = function () { return window.CS_PLAN; };
  var ID = /^[A-Za-z0-9_-]{1,80}$/, MAX = 3, SITE = "https://commonshade.asia";
  var esc = function (t) { return String(t == null ? "" : t).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  var has = function (o, k) { return !!o && Object.prototype.hasOwnProperty.call(o, k); };
  var M = null, mWait = null;
  function manifest() {
    if (M) return Promise.resolve(M);
    if (!mWait) mWait = fetch("/solutions/city-options.json", { credentials: "same-origin" }).then(function (r) { if (!r.ok) throw new Error("status " + r.status); return r.json(); })
      .then(function (m) { if (!m || m.format !== "common-shade-city-options") throw new Error("format"); M = m; return m; })
      .catch(function (e) { mWait = null; throw e; });
    return mWait;
  }
  var links = function (p) { return Array.isArray((p || P().get()).solutionLinks) ? (p || P().get()).solutionLinks : []; };
  var leverTitle = function (id) { var v = P().lever(id); return v ? v.title : id; };
  var cityName = function (cid) { return M && M.cities[cid] ? M.cities[cid].name : ""; };
  var solTitle = function (l) { return M && M.solutions[l.solutionId] ? M.solutions[l.solutionId].name : (l.title || l.solutionId); };
  var retired = function (l) { return !!M && !M.solutions[l.solutionId]; };
  var plural = function (n, a, b) { return n + " " + (n === 1 ? a : (b || a + "s")); };

  /* ---------------- the route ---------------- */
  // parse "#review-solutions?…" without throwing; anything malformed is dropped, never guessed
  function parseRoute(hash) {
    var m = /^#review-solutions(?:\?(.*))?$/.exec(hash || ""); if (!m) return null;
    var q; try { q = new URLSearchParams(m[1] || ""); } catch (e) { return { bad: true }; }
    var list = function (k) { var v = q.get(k) || ""; return v.split(",").map(function (x) { return x.trim(); }).filter(function (x) { return ID.test(x); }); };
    var ids = list("ids").filter(function (x, i, a) { return a.indexOf(x) === i; });
    var r = { city: ID.test(q.get("city") || "") ? q.get("city") : "", loop: ID.test(q.get("loop") || "") ? q.get("loop") : "", ids: ids.slice(0, MAX), tooMany: ids.length > MAX };
    r.library = list("library").filter(function (x) { return r.ids.indexOf(x) >= 0; });
    return r;
  }
  function consume() { try { history.replaceState(null, "", location.pathname + location.search); } catch (e) { /* the review still closes */ } }

  /* ---------------- review what will change ---------------- */
  var box = function () { return document.getElementById("review-solutions"); };
  var R = null, applied = null, busy = false;
  function review(route) {
    var b = box(); if (!b) return;
    if (window.CS_PLAN_CONFLICT === true || window.CS_PLAN_CONFLICT === "solutions") {
      b.innerHTML = '<h2 class="cp-h" id="cp-review-h">Review what will change</h2><p class="cs-note cs-note--watch" role="status"><span class="cs-note__label">Nothing was changed</span> This link asked to start a new plan and to add library options at the same time, so neither was done. Open the options again from the solutions library, or follow the other link on its own.</p><p><a href="/solutions/">Back to the solutions library</a></p>';
      b.hidden = false; b.focus(); return;
    }
    if (!route || route.bad || !route.ids.length) { b.innerHTML = '<h2 class="cp-h" id="cp-review-h">Review what will change</h2><p class="cs-note cs-note--watch" role="status"><span class="cs-note__label">Nothing to review</span> This link names no option from the solutions library that can be read, so nothing was changed.</p><p><a href="/solutions/">Browse all solutions</a></p>'; b.hidden = false; b.focus(); consume(); return; }
    b.innerHTML = '<p class="cp-wait" role="status">Reading the options…</p>'; b.hidden = false;
    manifest().then(function () { build(route); }, function () {
      b.innerHTML = '<h2 class="cp-h" id="cp-review-h">Review what will change</h2><p class="cs-note cs-note--watch" role="alert"><span class="cs-note__label">Could not load</span> The list of options could not be read, so nothing was changed. Check the connection and reload this page.</p>';
      b.focus();
    });
  }
  function build(route) {
    var b = box(), plan = P().get(), city = route.city && M.cities[route.city] ? route.city : "", c = city ? M.cities[city] : null;
    var loop = city && route.loop && c.loops.some(function (l) { return l.id === route.loop; }) ? route.loop : "";
    var known = route.ids.filter(function (id) { return M.solutions[id]; }), unknown = route.ids.filter(function (id) { return !M.solutions[id]; });
    var inCity = function (id) { return c && route.library.indexOf(id) < 0 && c.loops.some(function (l) { return (!loop || l.id === loop) && l.options.indexOf(id) >= 0; }); };
    var empty = !plan.levers.length && !plan.place && !plan.cityId && !links(plan).length;
    var same = c && (plan.cityId === city || (!plan.cityId && plan.place && plan.place.trim().toLowerCase().split(",")[0] === c.name.toLowerCase()));
    R = { city: city, loop: loop, ids: known, inCity: inCity, empty: empty, same: !!same, diff: !!c && !empty && !same, back: "/solutions/?" + new URLSearchParams(Object.assign({}, city ? { city: city } : {}, loop ? { loop: loop } : {})).toString() + "#compare" };
    var place = !c ? '<p>These options come from the solutions library, not from a city’s evidence. They are added to your plan as library records' + (plan.place ? ", for " + esc(plan.place) : "") + ".</p>" :
      empty ? "<p>Your plan is empty. Adding these sets its place to <b>" + esc(c.name + ", " + c.country) + "</b>.</p>" :
      same ? "<p>Your plan is already for <b>" + esc(c.name) + "</b>. Everything in it stays as it is.</p>" :
      '<fieldset class="cp-fs"><legend>Your plan is for ' + esc(plan.place || "another place") + ". These options come from " + esc(c.name) + "’s evidence.</legend>" +
      '<label class="cp-radio"><input type="radio" name="cp-place" value="keep" checked> <span><b>Keep my current plan</b> as it is, and add nothing yet</span></label>' +
      '<label class="cp-radio"><input type="radio" name="cp-place" value="nocity"> <span><b>Use options without city evidence</b>: add them to the plan for ' + esc(plan.place || "your place") + " as library records, without " + esc(c.name) + "’s evidence</span></label>" +
      '<label class="cp-radio"><input type="radio" name="cp-place" value="new"> <span><b>Start a separate draft for ' + esc(c.name) + "</b></span></label>" +
      '<div class="cp-confirm" hidden><p class="cs-note cs-note--watch"><span class="cs-note__label">One plan at a time</span> This browser holds one plan. A new draft for ' + esc(c.name) + " replaces the plan for " + esc(plan.place || "your place") + " here. Save it as a file first if you want to keep it.</p>" +
      '<label class="cp-check"><input type="checkbox" id="cp-confirm-new"> <span>Yes, replace the plan in this browser with a new draft for ' + esc(c.name) + "</span></label></div>" +
      '<p><button type="button" class="btn btn--sm btn--ghost" data-pl-act="save">Save my current plan as a file</button></p></fieldset>';
    var opts = known.map(function (id, i) {
      var s = M.solutions[id], valid = s.levers.filter(function (lv) { return P().lever(lv); }), linked = links(plan).filter(function (l) { return l.solutionId === id; })[0];
      var why = inCity(id) ? c.loops.filter(function (l) { return (!loop || l.id === loop) && l.options.indexOf(id) >= 0; }).map(function (l) { return esc(l.name); }).join("; ") : "";
      var head = '<legend><span class="cp-opt__n">' + (i + 1) + ".</span> " + esc(s.name) + "</legend>" + (why ? '<p class="cp-opt__why">Linked to ' + esc(c.name) + "’s evidence: " + why + "</p>" : '<p class="cp-opt__why">From the solutions library.</p>');
      if (linked) return '<fieldset class="cp-opt" data-cp-opt="' + id + '">' + head + '<p class="cp-opt__state">Already in your plan, under “' + esc(leverTitle(linked.leverId)) + "”. Nothing changes for it.</p></fieldset>";
      if (!valid.length) return '<fieldset class="cp-opt" data-cp-opt="' + id + '">' + head + '<p class="cp-opt__state">No action in the current plan workbook matches this option, so it is left out.</p></fieldset>';
      var name = "cp-a-" + i, inPlan = function (lv) { return plan.levers.indexOf(lv) >= 0; };
      var radios = valid.length === 1 ?
        '<label class="cp-radio"><input type="radio" name="' + name + '" value="' + valid[0] + '" checked> <span>Add under <b>' + esc(leverTitle(valid[0])) + "</b>" + (inPlan(valid[0]) ? ' <em class="cp-in">Already in your plan</em>' : "") + "</span></label>" :
        '<label class="cp-radio"><input type="radio" name="' + name + '" value="" checked> <span>Choose an action for this option</span></label>' +
        valid.map(function (lv) { return '<label class="cp-radio"><input type="radio" name="' + name + '" value="' + lv + '"> <span>Add under <b>' + esc(leverTitle(lv)) + "</b>" + (inPlan(lv) ? ' <em class="cp-in">Already in your plan</em>' : "") + "</span></label>"; }).join("");
      return '<fieldset class="cp-opt" data-cp-opt="' + id + '">' + head + '<p class="cp-opt__q">Which action in your plan does it belong to?' + (valid.length > 1 ? " It fits " + valid.length + " actions; choose one." : "") + "</p>" + radios +
        '<label class="cp-radio"><input type="radio" name="' + name + '" value="-"> <span>Leave this out</span></label></fieldset>';
    }).join("");
    b.innerHTML = '<h2 class="cp-h" id="cp-review-h">Review what will change</h2>' +
      '<p class="cp-lede">Nothing changes until you choose “Add to my plan”. Who leads, who pays and when stay as you set them; for a new action they start as suggestions you can change.</p>' +
      (route.tooMany ? '<p class="cs-note cs-note--watch"><span class="cs-note__label">Three at a time</span> The link named more than three options; the first three are shown.</p>' : "") +
      (unknown.length ? '<p class="cs-note cs-note--watch"><span class="cs-note__label">Not in the current library</span> ' + plural(unknown.length, "option") + " named in the link could not be found and " + (unknown.length === 1 ? "is" : "are") + " left out.</p>" : "") +
      '<h3 class="cp-h3">Place</h3>' + place + '<h3 class="cp-h3">Options</h3>' + (opts || "<p>No option in this link can be added.</p>") +
      '<p class="cp-err" role="alert" hidden></p><div class="cp-btns"><button type="button" class="btn" data-cp-apply>Add to my plan</button> <a class="btn btn--ghost" href="' + esc(R.back) + '">Back to comparison</a> <button type="button" class="btn btn--ghost" data-cp-cancel>Cancel</button></div>';
    b.hidden = false; b.scrollIntoView({ block: "start" }); b.focus({ preventScroll: true });
    consume();   // the review stays on screen; a reload or a shared address no longer reopens it
  }
  // the change set, computed from a copy: what will be added, nothing overwritten
  function changeSet() {
    var b = box(), plan = JSON.parse(JSON.stringify(P().get())), mode = R.diff ? ((b.querySelector('input[name="cp-place"]:checked') || {}).value || "keep") : (R.city ? "city" : "nocity");
    if (R.diff && mode === "keep") return { error: "Your current plan is kept as it is. To add these options, choose “Use options without city evidence” or “Start a separate draft”." };
    if (mode === "new" && !(document.getElementById("cp-confirm-new") || {}).checked) return { error: "Tick the box to confirm a new draft replaces the plan in this browser, or choose another option.", focus: "cp-confirm-new" };
    var picks = [], missing = [];
    [].forEach.call(b.querySelectorAll("fieldset.cp-opt"), function (fs) {
      var id = fs.getAttribute("data-cp-opt"), r = fs.querySelector('input[type="radio"]:checked');
      if (!fs.querySelector('input[type="radio"]')) return;
      if (!r || r.value === "") { missing.push(fs); return; }
      if (r.value !== "-") picks.push({ id: id, lever: r.value });
    });
    if (missing.length) return { error: "Choose an action for each option, or “Leave this out”.", focusEl: missing[0].querySelector("input") };
    if (!picks.length) return { error: "Nothing is chosen to add." };
    var base = mode === "new" ? P().empty() : plan, cs = { mode: mode, setPlace: "", setCity: "", addLevers: [], links: [] };
    if (R.city && (mode === "new" || (mode === "city" && R.empty))) { cs.setPlace = M.cities[R.city].name + ", " + M.cities[R.city].country; cs.setCity = R.city; }
    else if (mode === "city" && R.same && !base.cityId) cs.setCity = R.city;
    picks.forEach(function (p) {
      if (base.levers.indexOf(p.lever) < 0 && cs.addLevers.indexOf(p.lever) < 0) cs.addLevers.push(p.lever);
      var fromCity = mode !== "nocity" && R.city && R.inCity(p.id);
      var loops = fromCity ? M.cities[R.city].loops.filter(function (l) { return (!R.loop || l.id === R.loop) && l.options.indexOf(p.id) >= 0; }).map(function (l) { return l.id; }) : [];
      cs.links.push({ solutionId: p.id, leverId: p.lever, origin: fromCity ? "city" : "library", originCityId: fromCity ? R.city : "", loopIds: loops, question: "", localNote: "", title: M.solutions[p.id].name.slice(0, 200) });
    });
    return cs;
  }
  function applySet(cs) {
    var before = P().get(), beforeJ = JSON.stringify(before), next = cs.mode === "new" ? P().empty() : JSON.parse(beforeJ);
    if (cs.setPlace) next.place = cs.setPlace;
    if (cs.setCity) next.cityId = cs.setCity;
    cs.addLevers.forEach(function (lv) { if (next.levers.indexOf(lv) < 0) next.levers.push(lv); });
    next.solutionLinks = (next.solutionLinks || []).concat(cs.links.filter(function (l) { return !(next.solutionLinks || []).some(function (x) { return x.solutionId === l.solutionId; }); }));
    P().set(next); cs.addLevers.forEach(function (lv) { P().row(lv); });
    var ok = P().save(); P().render();
    applied = { before: beforeJ, after: JSON.stringify(P().get()) };
    return ok;
  }
  function result(cs, ok) {
    var b = box(), n = cs.addLevers.length, k = cs.links.length;
    var msg = (cs.mode === "new" ? "Started a new draft for " + esc(cs.setPlace) + ". " : cs.setPlace ? "Set the place to " + esc(cs.setPlace) + ". " : "") +
      (n ? "Added " + plural(n, "action") + " and linked " : "Linked ") + plural(k, "option") + (n ? "" : " to actions already in your plan") + ". Nothing else in the plan changed." +
      (cs.links.some(function (l) { return l.origin === "library"; }) ? " Options without city evidence are marked as library records." : "");
    b.innerHTML = '<h2 class="cp-h" id="cp-review-h">Review what will change</h2><div class="cs-note cs-note--example" role="status"><p class="cs-note__label">' + (ok ? "Added to your plan" : "Added, not saved") + "</p><p>" + msg + "</p>" +
      (ok ? "" : "<p><b>This browser could not save the plan. Download the editable file before leaving.</b></p>") +
      '<p class="cp-btns"><button type="button" class="btn btn--sm" data-cp-goto="' + esc((cs.links[0] || {}).leverId || "") + '">Review the action</button> <button type="button" class="btn btn--sm btn--ghost" data-cp-undo>Undo</button></p></div>';
    b.focus();
  }
  // another tab or window saved a different plan since this page read it: never write over it
  // (the storage event fires only for writes from other tabs and windows, so this page's own saves never trip it)
  var elsewhere = false;
  window.addEventListener("storage", function (e) { if (P() && e.key === P().key) elsewhere = true; });
  function stale() { return elsewhere; }
  function undo() {
    var b = box(); if (!applied) return;
    if (JSON.stringify(P().get()) !== applied.after || elsewhere) {
      b.querySelector("[data-cp-undo]").outerHTML = '<span class="cp-err">The plan has changed since these were added, so undo is not available. Remove an option in step 3 instead; its action stays.</span>'; return;
    }
    P().set(JSON.parse(applied.before)); P().save(); P().render(); applied = null;
    b.innerHTML = '<h2 class="cp-h" id="cp-review-h">Review what will change</h2><p class="cs-note cs-note--example" role="status"><span class="cs-note__label">Undone</span> Your plan is as it was.</p>'; b.focus();
  }
  document.addEventListener("change", function (e) {
    var t = e.target; if (!t || t.name !== "cp-place") return;
    var c = box() && box().querySelector(".cp-confirm"); if (c) c.hidden = t.value !== "new";
  });
  document.addEventListener("click", function (e) {
    var t = e.target.closest && e.target.closest("[data-cp-apply],[data-cp-cancel],[data-cp-undo],[data-cp-goto],[data-cp-remove],[data-cp-focus],[data-cp-brief]");
    if (!t) return;
    if (t.hasAttribute("data-cp-apply")) {
      if (busy || !R) return; busy = true; t.disabled = true;
      var cs = stale() ? { error: "This plan was changed in another tab or window, so nothing was added. Reload this page to see the latest plan, then review the options again." } : changeSet(), err = box().querySelector(".cp-err");
      if (cs.error) { err.textContent = cs.error; err.hidden = false; busy = false; t.disabled = false; var f = cs.focusEl || (cs.focus && document.getElementById(cs.focus)); if (f) f.focus(); return; }
      var ok = applySet(cs); consume(); R = null; result(cs, ok); busy = false; return;
    }
    if (t.hasAttribute("data-cp-cancel")) { consume(); R = null; box().innerHTML = '<h2 class="cp-h" id="cp-review-h">Review what will change</h2><p role="status">Nothing changed. <a href="/solutions/">Back to the solutions library</a></p>'; box().focus(); return; }
    if (t.hasAttribute("data-cp-undo")) { undo(); return; }
    if (t.hasAttribute("data-cp-goto")) { var row = document.querySelector('[data-pl-row="' + t.getAttribute("data-cp-goto") + '"]') || document.getElementById("plan-step-3"); if (row) { row.scrollIntoView({ block: "start" }); var x = row.querySelector("select, input"); if (x) x.focus({ preventScroll: true }); } return; }
    if (t.hasAttribute("data-cp-remove")) {
      var sid = t.getAttribute("data-cp-remove"), p = P().get(), lv = (links(p).filter(function (l) { return l.solutionId === sid; })[0] || {}).leverId;
      p.solutionLinks = links(p).filter(function (l) { return l.solutionId !== sid; }); P().save(); P().rows(); P().summary(); P().actions();
      var row2 = lv && document.querySelector('[data-pl-row="' + lv + '"]'), st = document.querySelector("[data-pl-status]");
      if (st) st.textContent = "Option removed. Its action stays in the plan.";
      if (row2) { var y = row2.querySelector("select"); if (y) y.focus(); }
      return;
    }
    if (t.hasAttribute("data-cp-focus")) { var el = document.querySelector(t.getAttribute("data-cp-focus")); if (el) { el.scrollIntoView({ block: "center" }); el.focus({ preventScroll: true }); } return; }
    if (t.hasAttribute("data-cp-brief")) { brief(); return; }
  });

  /* ---------------- the workbook: step 2, step 3, the summary ---------------- */
  document.addEventListener("input", function (e) {
    var t = e.target, f = t && (t.getAttribute("data-cp-q") ? "question" : t.getAttribute("data-cp-note") ? "localNote" : "");
    if (!f) return;
    var sid = t.getAttribute("data-cp-q") || t.getAttribute("data-cp-note"), l = links().filter(function (x) { return x.solutionId === sid; })[0];
    if (!l) return; l[f] = t.value.slice(0, 400); P().save(); P().summary();
  });
  var H = window.CS_PLAN_HOOKS = window.CS_PLAN_HOOKS || {};
  H.actionTag = function (lv) { var n = links().filter(function (l) { return l.leverId === lv; }).length; return n ? ' <span class="cp-tag">' + plural(n, "linked option") + "</span>" : ""; };
  H.actionsExtra = function () { var p = P().get(), q = p.cityId ? "?city=" + encodeURIComponent(p.cityId) : ""; return '<p class="cp-more"><a href="/solutions/' + q + '">Find more options</a> in the solutions library' + (p.cityId && cityName(p.cityId) ? ", starting with those linked to " + esc(cityName(p.cityId)) : "") + ". Shortlist up to three, then review them here before anything changes.</p>"; };
  H.rowExtra = function (lv) {
    var ls = links().filter(function (l) { return l.leverId === lv; }); if (!ls.length) return "";
    var now = ls.filter(function (l) { return !retired(l); }), gone = ls.filter(retired);
    var one = function (l) {
      var origin = l.origin === "city" && l.originCityId ? "From " + (cityName(l.originCityId) || l.originCityId) + "’s evidence" + (M && M.cities[l.originCityId] ? ": " + M.cities[l.originCityId].loops.filter(function (x) { return l.loopIds.indexOf(x.id) >= 0; }).map(function (x) { return x.name; }).join("; ") : "") : "From the solutions library, without city evidence";
      var t = solTitle(l), u = retired(l) ? "" : "/solutions/" + (l.originCityId ? "?city=" + encodeURIComponent(l.originCityId) : "") + "#" + l.solutionId;
      return '<li class="cp-link"><p class="cp-link__t">' + (u ? '<a href="' + u + '">' + esc(t) + "</a>" : esc(t)) + ' <span class="cp-link__o">' + esc(origin) + "</span></p>" +
        '<label>What needs checking here? <input type="text" data-cp-q="' + l.solutionId + '" value="' + esc(l.question) + '" maxlength="400" placeholder="e.g. whether clinics have the staff and water this needs"></label>' +
        '<label>Local implementation note <input type="text" data-cp-note="' + l.solutionId + '" value="' + esc(l.localNote) + '" maxlength="400" placeholder="e.g. start with the two busiest primary health centres"></label>' +
        '<button type="button" class="link cp-link__rm" data-cp-remove="' + l.solutionId + '">Remove this option<span class="visually-hidden">: ' + esc(t) + "</span></button></li>";
    };
    return '<div class="cp-how plan-row__wide"><p class="cp-how__h">How we might do this</p><p class="plan-step__hint">Options from the solutions library. These relate to the issue; local suitability still needs checking.</p>' +
      (now.length ? '<ul class="cp-links">' + now.map(one).join("") + "</ul>" : "") +
      (gone.length ? '<p class="cp-how__h">No longer in the current library</p><ul class="cp-links">' + gone.map(one).join("") + "</ul>" : "") + "</div>";
  };
  // decisions still open: each one links to the field where it is decided
  function decisions() {
    var p = P().get(), out = [], payers = P().payers || [];
    if (!(p.place || "").trim()) out.push({ t: "Name the place this plan is for", f: "#plan-place" });
    p.levers.filter(function (lv) { return P().lever(lv); }).forEach(function (lv) {
      var r = p.rows[lv] || {};
      if (!r.payer || r.payer === payers[0]) out.push({ t: "Who pays for “" + leverTitle(lv) + "”", f: '[data-pl-row="' + lv + '"] [data-pl-field="payer"]' });
    });
    links(p).forEach(function (l) {
      if (retired(l)) out.push({ t: "“" + solTitle(l) + "” is no longer in the current library: keep the note or remove it", f: '[data-cp-q="' + l.solutionId + '"]' });
      else if (!(l.question || "").trim()) out.push({ t: "What needs checking here for “" + solTitle(l) + "”", f: '[data-cp-q="' + l.solutionId + '"]' });
      if (l.origin === "city" && p.cityId && l.originCityId && l.originCityId !== p.cityId) out.push({ t: "“" + solTitle(l) + "” comes from " + (cityName(l.originCityId) || "another city") + "’s evidence: check it fits " + (p.place || "this place"), f: '[data-cp-note="' + l.solutionId + '"]' });
    });
    return out;
  }
  H.summaryExtra = function () {
    var d = decisions();
    return '<div class="cp-open"><p class="plan-summary__line"><b>Decisions still open</b></p>' + (d.length ? '<ul class="cp-open__list">' + d.slice(0, 12).map(function (x) { return '<li><button type="button" class="link" data-cp-focus="' + esc(x.f) + '">' + esc(x.t) + "</button></li>"; }).join("") + "</ul>" + (d.length > 12 ? "<p class=\"plan-summary__note\">And " + (d.length - 12) + " more.</p>" : "") : '<p class="plan-summary__note">None recorded. That describes the plan’s fields, not whether everyone has agreed.</p>') + "</div>";
  };
  H.summaryActions = function () { var p = P().get(); return p.levers.length || p.place ? '<button type="button" class="btn btn--sm btn--ghost" data-cp-brief>Prepare a meeting brief</button>' : ""; };
  H.textExtra = function (lv) {
    var ls = links().filter(function (l) { return l.leverId === lv; }); if (!ls.length) return [];
    var L = ["   How we might do this:"];
    ls.forEach(function (l) { L.push("   - " + solTitle(l) + (retired(l) ? " (no longer in the current library)" : "") + (l.origin === "city" && l.originCityId ? " [from " + (cityName(l.originCityId) || l.originCityId) + "’s evidence]" : " [solutions library]"));
      L.push("     What needs checking here: " + (l.question || "(not set)")); if (l.localNote) L.push("     Local implementation note: " + l.localNote); });
    return L;
  };
  H.textTail = function () { var d = decisions(); return d.length ? ["", "DECISIONS STILL OPEN"].concat(d.map(function (x) { return "- " + x.t; })) : []; };
  H.printExtra = function (h) {
    var ls = links(); if (!ls.length) return "";
    return "<h2>How we might do this</h2><table><thead><tr><th>Action</th><th>Option</th><th>What needs checking here</th><th>Local note</th></tr></thead><tbody>" +
      ls.map(function (l) { return "<tr><td>" + h(leverTitle(l.leverId)) + "</td><td><strong>" + h(solTitle(l)) + '</strong><br><span class="note">' + h(l.origin === "city" && l.originCityId ? "From " + (cityName(l.originCityId) || l.originCityId) + "’s evidence" : "Solutions library") + '</span></td><td class="' + (l.question ? "" : "gap") + '">' + h(l.question || "Not set") + "</td><td>" + h(l.localNote || "") + "</td></tr>"; }).join("") +
      '</tbody></table><p class="note">Options relate to the issue described; local suitability still needs checking.</p>';
  };

  /* ---------------- the meeting brief: one model, read as HTML, as text and on paper ---------------- */
  function model() {
    var p = P().get(), refs = [], ref = function (label, url) { for (var i = 0; i < refs.length; i++) if (refs[i].url === url) return i + 1; refs.push({ label: label, url: url }); return refs.length; };
    var G = (typeof PLAN_GROUPS !== "undefined" ? PLAN_GROUPS : []).filter(function (g) { return g.id === p.group; })[0];
    var LAD = typeof PLACE_SIM !== "undefined" ? PLACE_SIM.statuses : [], rank = function (s) { for (var i = 0; i < LAD.length; i++) if (LAD[i].id === (s || "proposed")) return i; return 0; };
    var PH = typeof PLAN_PHASES !== "undefined" ? PLAN_PHASES : [], phase = function (id) { return (PH.filter(function (x) { return x.id === id; })[0] || {}).name || ""; };
    var lvs = p.levers.filter(function (lv) { return P().lever(lv); }), know = [], seen = {};
    links(p).forEach(function (l) {
      if (l.origin !== "city" || !M || !M.cities[l.originCityId]) return;
      M.cities[l.originCityId].loops.filter(function (x) { return l.loopIds.indexOf(x.id) >= 0 && !seen[l.originCityId + x.id]; }).forEach(function (x) {
        seen[l.originCityId + x.id] = 1; know.push({ t: x.name + ". " + x.why, r: x.src && x.src.url ? ref(x.src.label, x.src.url) : 0 });
      });
    });
    var proposed = lvs.map(function (lv) { var r = p.rows[lv] || {}, ls = links(p).filter(function (l) { return l.leverId === lv; });
      return { t: leverTitle(lv) + ". Leads: " + (P().inst(r.lead) || "not set") + ". Pays: " + (r.payer || "not set") + (phase(r.phase) ? ". When: " + phase(r.phase).toLowerCase() : "") + ".",
        sub: ls.map(function (l) { return { t: "Option: " + solTitle(l) + (l.question ? ". To check here: " + l.question : "") + (l.localNote ? ". Note: " + l.localNote : ""), r: retired(l) ? 0 : ref("Common Shade solutions library: " + solTitle(l), SITE + "/solutions/" + l.solutionId + "/") }; }) }; });
    var agreed = lvs.filter(function (lv) { var r = p.rows[lv] || {}; return rank(r.status) >= rank("agreed") && String(r.ev || "").trim(); })
      .map(function (lv) { var r = p.rows[lv]; return { t: leverTitle(lv) + ": " + ((LAD[rank(r.status)] || {}).name || "") + ", shown by " + r.ev + "." }; });
    ref("Common Shade, Plan a response (workbook)", SITE + "/plan/");
    return {
      title: "Heat response: " + (p.place || "draft"), status: "Working draft for discussion", date: new Date().toISOString().slice(0, 10),
      sections: [
        { h: "What are we discussing", items: [{ t: "Working draft for discussion. Nothing in it is a commitment until those named agree." }, { t: "Place: " + (p.place || "not set") + ". People at risk: " + (G ? G.name : "not set") + "." }, { t: plural(lvs.length, "action") + " proposed, with " + plural(links(p).length, "option") + " from the solutions library." }] },
        { h: "What do we know here", items: know.length ? know.concat([{ t: "These options relate to the issue described here. Local suitability still needs checking." }]) : [{ t: "No city evidence is attached to this plan yet." }] },
        { h: "What is proposed", items: proposed.length ? proposed : [{ t: "No actions chosen yet." }] },
        { h: "What has been agreed", items: agreed.length ? agreed : [{ t: "Nothing is recorded as agreed, with evidence, yet." }] },
        { h: "What needs a decision", items: (function () { var d = decisions().map(function (x) { return { t: x.t + "." }; }), f = typeof window.CS_FUND_OPEN === "function" ? (window.CS_FUND_OPEN() || []).slice(0, 1) : []; d = d.concat(f); return d.length ? d : [{ t: "None recorded in the plan’s fields." }]; }()) },
        { h: "Where did this come from", refs: true }
      ], refs: refs };
  }
  function briefHTML(m) {
    var item = function (x) { return "<li>" + esc(x.t) + (x.r ? ' <sup>[' + x.r + "]</sup>" : "") + (x.sub && x.sub.length ? "<ul>" + x.sub.map(item).join("") + "</ul>" : "") + "</li>"; };
    return '<p class="cp-brief__k">' + esc(m.status) + " · " + esc(m.date) + '</p><h2 class="cp-h" id="cp-brief-h">' + esc(m.title) + "</h2>" +
      m.sections.map(function (s, i) { return '<h3 class="cp-brief__h">' + (i + 1) + ". " + esc(s.h) + "</h3>" + (s.refs ? '<ol class="cp-brief__refs">' + m.refs.map(function (r) { return '<li>' + esc(r.label) + ". " + esc(r.url) + "</li>"; }).join("") + "</ol>" : '<ul class="cp-brief__ul">' + s.items.map(item).join("") + "</ul>"); }).join("") +
      '<p class="cp-brief__note">Made with Common Shade from this plan. Figures stay in their sources’ words; a figure for several places together is not a figure for one of them.</p>';
  }
  function briefText(m) {
    var L = [m.title.toUpperCase(), m.status + " · " + m.date, ""];
    var item = function (x, pad) { L.push(pad + "- " + x.t + (x.r ? " [" + x.r + "]" : "")); (x.sub || []).forEach(function (y) { item(y, pad + "  "); }); };
    m.sections.forEach(function (s, i) { L.push((i + 1) + ". " + s.h.toUpperCase()); if (s.refs) m.refs.forEach(function (r, j) { L.push("[" + (j + 1) + "] " + r.label + ". " + r.url); }); else s.items.forEach(function (x) { item(x, ""); }); L.push(""); });
    return L.join("\n");
  }
  H.brief = function () { return model(); };
  function brief() {
    var b = document.getElementById("meeting-brief"); if (!b) return;
    var go = function () {
      var m = model();
      b.innerHTML = '<div class="cp-brief__sheet">' + briefHTML(m) + "</div>" +
        '<p class="cp-btns cp-brief__tools"><button type="button" class="btn btn--sm" data-cp-print>Print or save PDF</button> <button type="button" class="btn btn--sm btn--ghost" data-cp-copy>Copy meeting brief</button> <a class="btn btn--sm btn--ghost" href="#plan-summary" data-cp-close>Return to plan</a></p>' +
        '<p class="cp-brief__priv">This brief is made in your browser. Nothing is sent to Common Shade: printing or copying shares only what you choose to pass on.</p><p class="cp-brief__st" role="status"></p>';
      b.hidden = false; b.scrollIntoView({ block: "start" }); b.focus({ preventScroll: true });
    };
    if (links().length) manifest().then(go, go); else go();
  }
  document.addEventListener("click", function (e) {
    var t = e.target.closest && e.target.closest("[data-cp-print],[data-cp-copy],[data-cp-close]"); if (!t) return;
    var b = document.getElementById("meeting-brief"), st = b && b.querySelector(".cp-brief__st");
    if (t.hasAttribute("data-cp-close")) { b.hidden = true; return; }
    if (t.hasAttribute("data-cp-copy")) {
      var txt = briefText(model());
      (window.CSCopy ? CSCopy(txt) : Promise.reject()).then(function () { if (st) st.textContent = "Meeting brief copied."; }, function () { if (st) st.textContent = "Could not copy. Use “Print or save PDF” instead."; });
      return;
    }
    if (t.hasAttribute("data-cp-print")) {
      var sheet = b.querySelector(".cp-brief__sheet"), wrap = document.createElement("div"); wrap.id = "cp-print"; wrap.innerHTML = sheet.innerHTML; document.body.appendChild(wrap);
      var root = document.documentElement; root.classList.add("cp-printing");
      var done = function () { root.classList.remove("cp-printing"); wrap.remove(); window.removeEventListener("afterprint", done); };
      window.addEventListener("afterprint", done); window.print();
    }
  });

  /* ---------------- which step is on the screen ---------------- */
  // a line under the header that names the step in view, counted from the page; it says where the reader is, never what is finished
  (function () {
    var el = document.getElementById("plan-where"), steps = [].slice.call(document.querySelectorAll(".plan-step")); if (!el || !steps.length) return;
    var b = el.querySelector("b"), s = el.querySelector("span"), at = -1, due = false;
    function look() {
      due = false;
      var line = window.innerHeight * 0.4, k = 0;
      steps.forEach(function (x, i) { if (x.getBoundingClientRect().top <= line) k = i; });
      if (k === at) return; at = k;
      var l = steps[k].querySelector("legend"), n = l.querySelector("span");
      b.textContent = "Your plan: step " + (k + 1) + " of " + steps.length;
      s.textContent = l.textContent.replace(n ? n.textContent : "", "").trim();
    }
    function ask() { if (!due) { due = true; requestAnimationFrame(look); } }
    look(); el.hidden = false;
    window.addEventListener("scroll", ask, { passive: true }); window.addEventListener("resize", ask);
  })();

  /* ---------------- start ---------------- */
  function start() {
    var p = P(); if (!p) return;
    var route = parseRoute(location.hash);
    if (window.CS_PLAN_CONFLICT === true || window.CS_PLAN_CONFLICT === "solutions") review(null);
    else if (route) review(route);
    // with links saved, read the manifest once so retired options and city names show; the plan works without it
    if (links().length) manifest().then(function () { p.rows(); p.summary(); }, function () {});
  }
  H.boot = start;
  if (window.CS_PLAN_BOOTED) start();
  window.addEventListener("hashchange", function () { if (/^#review-solutions/.test(location.hash) && P()) review(parseRoute(location.hash)); });
})();
