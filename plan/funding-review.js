/* Plan a response: funding routes under review, and the funding decision note (Phase 4, December 2026).
   - #review-funding?ids=a,b,c   (up to three published organisational listings) or #review-funding?programme=prog-x.
     The fragment is parsed safely, every id is looked up in /opportunities/funding-refs.json (the published collection),
     shown as "Review what will change", applied once from a copy of the plan, then consumed with replaceState.
   - Reviews live in the plan (bth-plan-v1) as plan.fundingReviews [{id, leverId, solutionId, needId, routeKind, reference
     {kind: "round"|"programme", id} | null, costItem, decision, question, ownerRole, reviewOn}]; script.js keeps only their
     shape. Names, statuses and links are always read again from the published lookup, never from a saved file.
   - A route under review is not money secured: nothing here applies for anything, records an award or changes who pays.
   Nothing is sent anywhere: the lookup and the two shared rule files are same-origin, and the plan stays in this browser
   or in files the reader saves. */
(function () {
  "use strict";
  var P = function () { return window.CS_PLAN; };
  var ID = /^[A-Za-z0-9_-]{1,80}$/, MAX = 3, SITE = "https://beattheheat.asia";
  var esc = function (t) { return String(t == null ? "" : t).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  var stop = function (t) { return String(t || "").trim().replace(/[.?!:;,]+$/, ""); };
  var dot = function (t) { var s = String(t || "").trim(); return /[.?!]$/.test(s) ? s : s + "."; };
  var plural = function (n, a, b) { return n + " " + (n === 1 ? a : (b || a + "s")); };
  var today = function () { return new Date().toISOString().slice(0, 10); };
  var V = (function () { var s = document.querySelector('script[src*="/plan/funding-review.js"]'), m = s && /[?&]v=(\d+)/.exec(s.src); return m ? m[1] : "1"; }());
  var DEC = [["terms", "Check the terms"], ["lead", "Explore a lead role"], ["partner", "Find a partner"], ["budget", "Discuss a budget line"], ["monitor", "Monitor a future round"], ["pass", "Pass for now"], ["history", "Keep for the record"]];
  var DEC_CLOSED = ["history", "monitor", "pass"], DEC_NAME = {}; DEC.forEach(function (d) { DEC_NAME[d[0]] = d[1]; });
  var ROUTE = [["department", "A government department's budget"], ["employer", "Employers"], ["programme", "A funding programme"], ["call", "A call, tender or prize"], ["other", "Another route"]], ROUTE_NAME = {}; ROUTE.forEach(function (d) { ROUTE_NAME[d[0]] = d[1]; });
  var FINQ = typeof FINANCE !== "undefined" && FINANCE ? FINANCE : null;
  var NEEDS = FINQ ? FINQ.needs.map(function (n) { return [n.id, n.need]; }) : [];
  var needName = function (id) { var n = NEEDS.filter(function (x) { return x[0] === id; })[0]; return n ? n[1] : "Not decided yet"; };
  var reviews = function (p) { var q = p || P().get(); return Array.isArray(q.fundingReviews) ? q.fundingReviews : []; };
  var leverTitle = function (id) { var v = id && P().lever(id); return v ? v.title : ""; };

  /* ---------------- the published lookup and the shared rules (loaded only when needed) ---------------- */
  var REF = null, wait = null;
  function script(src) { return new Promise(function (ok, no) { var s = document.createElement("script"); s.src = src; s.onload = ok; s.onerror = no; document.head.appendChild(s); }); }
  function load() {
    if (REF) return Promise.resolve(REF);
    if (!wait) wait = (window.FundCore ? Promise.resolve() : script("/heat-economy/funding-core.js?v=" + V))
      .then(function () { return window.HubCore ? null : script("/opportunities/hub-core.js?v=" + V); })
      .then(function () { return fetch("/opportunities/funding-refs.json", { credentials: "same-origin" }); })
      .then(function (r) { if (!r.ok) throw new Error("status " + r.status); return r.json(); })
      .then(function (d) { if (!d || d.format !== "common-shade-funding-refs" || !window.HubCore) throw new Error("format");
        var rounds = {}, progs = {}; (d.rounds || []).forEach(function (x) { rounds[x.id] = x; }); (d.programmes || []).forEach(function (x) { progs[x.id] = x; });
        REF = { rounds: rounds, progs: progs }; return REF; })
      .catch(function (e) { wait = null; throw e; });
    return wait;
  }
  var HC = function () { return window.HubCore; };
  // what a reference is now, read from the published collection; null when it is no longer there
  function resolve(ref) {
    if (!ref || !REF) return null; var now = Date.now(), H = HC();
    if (ref.kind === "round") { var it = REF.rounds[ref.id]; if (!it) return null;
      var l = H.lifecycle(it, now), v = H.verification(it, now), t = H.terms(it);
      return { kind: "round", id: it.id, name: it.title, issuer: it.org_name, purpose: H.PURPOSE[H.purposeOf(it)] || "", status: l.label, ver: v.label, closed: H.isArchived(it, now),
        verifiedOpen: H.verifiedOpen(it, now), terms: t.short + (t.amount && t.amount !== t.short ? " (" + t.amount + ")" : ""), deadline: H.deadlineLabel(it, now),
        page: SITE + "/opportunities/" + it.id + "/", official: it.official_url || "", programme: it.programme || "", routeKind: "call" }; }
    var p = REF.progs[ref.id]; if (!p) return null;
    return { kind: "programme", id: p.id, name: p.name, issuer: p.org_name, purpose: "Funding programme", status: roundState(p), ver: "", closed: false, verifiedOpen: false,
      terms: (p.instruments || []).map(function (i) { return (window.FundCore && window.FundCore.INSTRUMENT[i]) || i; }).join(", ") || "Not documented in the sources read.",
      deadline: "", page: SITE + "/heat-economy/money/#fund-" + p.id, official: p.url || "", rounds: p.rounds || [], routeKind: "programme" };
  }
  // a programme is never "closed" because one of its rounds closed
  function roundState(p) {
    var ids = (p.rounds || []).filter(function (id) { return REF.rounds[id]; }); if (!ids.length) return "No linked round in this collection";
    var now = Date.now(), H = HC(), st = ids.map(function (id) { return H.lifecycle(REF.rounds[id], now); });
    var live = st.filter(function (x) { return ["open", "closing", "rolling", "until-filled"].indexOf(x.status) > -1; })[0], up = st.filter(function (x) { return x.status === "upcoming"; })[0];
    return live ? "Round: " + live.label : up ? "Round: " + up.label : "Linked round closed; programme continues";
  }

  /* ---------------- the route ---------------- */
  function parseRoute(hash) {
    var m = /^#review-funding(?:\?(.*))?$/.exec(hash || ""); if (!m) return null;
    var q; try { q = new URLSearchParams(m[1] || ""); } catch (e) { return { bad: true }; }
    var ids = (q.get("ids") || "").split(",").map(function (x) { return x.trim(); }).filter(function (x, i, a) { return ID.test(x) && a.indexOf(x) === i; });
    var prog = ID.test(q.get("programme") || "") ? q.get("programme") : "";
    return { ids: ids.slice(0, MAX), tooMany: ids.length > MAX, programme: prog };
  }
  function consume() { try { history.replaceState(null, "", location.pathname + location.search); } catch (e) { /* the review still closes */ } }

  /* ---------------- review what will change ---------------- */
  var box = function () { return document.getElementById("review-funding"); };
  var R = null, applied = null, busy = false, elsewhere = false;
  window.addEventListener("storage", function (e) { if (P() && e.key === P().key) elsewhere = true; });
  var H2 = '<h2 class="cp-h" id="fr-review-h">Review a funding route</h2>';
  var selectNeed = function (name, v) { return '<select name="' + name + '"><option value="">Not decided yet</option>' + NEEDS.map(function (n) { return '<option value="' + n[0] + '"' + (v === n[0] ? " selected" : "") + ">" + esc(n[1]) + "</option>"; }).join("") + "</select>"; };
  var selectLever = function (name, v) { var p = P().get(); return '<select name="' + name + '"><option value="">Not tied to one action</option>' + p.levers.filter(function (id) { return P().lever(id); }).map(function (id) { return '<option value="' + id + '"' + (v === id ? " selected" : "") + ">" + esc(leverTitle(id)) + "</option>"; }).join("") + "</select>"; };
  var selectDec = function (name, v, closed) { return '<select name="' + name + '">' + DEC.filter(function (d) { return closed ? DEC_CLOSED.indexOf(d[0]) > -1 : d[0] !== "history"; }).map(function (d) { return '<option value="' + d[0] + '"' + (v === d[0] ? " selected" : "") + ">" + esc(d[1]) + "</option>"; }).join("") + "</select>"; };
  function review(route) {
    var b = box(); if (!b) return;
    if (window.CS_PLAN_CONFLICT === "funding") {
      b.innerHTML = H2 + '<p class="cs-note cs-note--watch" role="status"><span class="cs-note__label">Nothing was changed</span> This link asked to start a new plan and to review funding routes at the same time, so neither was done. Open the listing again from <a href="/opportunities/?view=funding">Heat Opportunities</a> or the <a href="/heat-economy/money/#landscape">funding landscape</a>.</p>';
      b.hidden = false; b.focus(); return;
    }
    if (!route || route.bad || (!route.ids.length && !route.programme)) { b.innerHTML = H2 + '<p class="cs-note cs-note--watch" role="status"><span class="cs-note__label">Nothing to review</span> This link names no published listing or programme that can be read, so nothing was changed.</p>'; b.hidden = false; b.focus(); consume(); return; }
    b.innerHTML = '<p class="cp-wait" role="status">Reading the published listings…</p>'; b.hidden = false;
    load().then(function () { build(route); }, function () {
      b.innerHTML = H2 + '<p class="cs-note cs-note--watch" role="alert"><span class="cs-note__label">Could not load</span> The published listings could not be read, so nothing was changed. Check the connection and reload this page.</p>'; b.focus();
    });
  }
  function build(route) {
    var b = box(), plan = P().get(), refs = route.programme ? [{ kind: "programme", id: route.programme }] : route.ids.map(function (id) { return { kind: "round", id: id }; });
    var known = refs.filter(function (r) { return resolve(r); }), unknown = refs.filter(function (r) { return !resolve(r); });
    R = { refs: known, back: route.programme ? "/heat-economy/money/#fund-" + route.programme : "/opportunities/?view=funding#compare=" + route.ids.join(",") };
    var rows = known.map(function (ref, i) {
      var x = resolve(ref), dup = reviews(plan).filter(function (r) { return r.reference && r.reference.kind === ref.kind && r.reference.id === ref.id; })[0];
      var head = '<legend><span class="cp-opt__n">' + (i + 1) + ".</span> " + esc(x.name) + '</legend><p class="cp-opt__why">' + esc(x.issuer) + " · " + esc(x.purpose) + " · " + esc(x.status) + (x.ver ? " · " + esc(x.ver) : "") + "</p>" +
        '<p class="cp-opt__why">' + esc(x.terms) + (x.deadline ? " · " + esc(x.deadline) : "") + "</p>";
      if (dup) return '<fieldset class="cp-opt" data-fr-opt="' + i + '">' + head + '<p class="cp-opt__state">Already in your funding review. Nothing changes for it.</p></fieldset>';
      var n = "fr-" + i;
      return '<fieldset class="cp-opt fr-opt" data-fr-opt="' + i + '" data-fr-ref="' + ref.kind + ":" + ref.id + '">' + head +
        (x.closed ? '<p class="cs-note cs-note--watch"><span class="cs-note__label">Closed round</span> This round is closed. It can be kept for the record, watched for a future round or passed over; it cannot be applied to.</p>' : "") +
        '<div class="fr-grid"><label>Which cost would it help with? ' + selectNeed(n + "-need", "") + "</label>" +
        '<label>Which action in the plan? ' + selectLever(n + "-lever", "") + "</label>" +
        '<label>What is the next decision? ' + selectDec(n + "-dec", x.closed ? "monitor" : "terms", x.closed) + "</label>" +
        '<label>Who looks into it (a role, not a name) <input type="text" name="' + n + '-owner" maxlength="120" placeholder="e.g. finance officer, health department"></label>' +
        '<label>Look at it again on <input type="date" name="' + n + '-on"></label>' +
        '<label class="fr-wide">The question to answer <input type="text" name="' + n + '-q" maxlength="400" placeholder="e.g. Can a city department lead, or does it need a registered partner?"></label></div>' +
        '<label class="cp-radio"><input type="checkbox" name="' + n + '-skip"> <span>Leave this one out</span></label></fieldset>';
    }).join("");
    b.innerHTML = H2 + '<p class="cp-lede">Nothing changes until you choose “Add to funding review”. This records a route to look into: it is not an application, it does not change who pays for any action, and it is not money secured.</p>' +
      (route.tooMany ? '<p class="cs-note cs-note--watch"><span class="cs-note__label">Three at a time</span> The link named more than three listings; the first three are shown.</p>' : "") +
      (unknown.length ? '<p class="cs-note cs-note--watch"><span class="cs-note__label">Not in the published collection</span> ' + plural(unknown.length, "reference") + " in the link could not be found and " + (unknown.length === 1 ? "is" : "are") + " left out. Only organisational listings and programmes can be reviewed here.</p>" : "") +
      (rows || "<p>No route in this link can be added.</p>") +
      '<p class="cp-err" role="alert" hidden></p><div class="cp-btns"><button type="button" class="btn" data-fr-apply' + (rows ? "" : " disabled") + '>Add to funding review</button> <a class="btn btn--ghost" href="' + esc(R.back) + '">' + (route.programme ? "Back to the programme" : "Back to comparison") + '</a> <button type="button" class="btn btn--ghost" data-fr-cancel>Cancel</button></div>';
    b.hidden = false; b.scrollIntoView({ block: "start" }); b.focus({ preventScroll: true });
    consume();
  }
  var uid = function () { return "fr" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); };
  function changeSet() {
    var b = box(), plan = P().get(), add = [];
    [].forEach.call(b.querySelectorAll("fieldset.fr-opt"), function (fs) {
      var i = fs.getAttribute("data-fr-opt"), n = "fr-" + i, val = function (k) { var el = fs.querySelector('[name="' + n + "-" + k + '"]'); return el ? (el.type === "checkbox" ? el.checked : el.value) : ""; };
      if (val("skip")) return; var rk = fs.getAttribute("data-fr-ref").split(":"), ref = { kind: rk[0], id: rk.slice(1).join(":") }, x = resolve(ref);
      if (!x || reviews(plan).some(function (r) { return r.reference && r.reference.kind === ref.kind && r.reference.id === ref.id; })) return;
      add.push({ id: uid(), leverId: val("lever") || null, solutionId: null, needId: val("need"), routeKind: x.routeKind, reference: ref, costItem: "", decision: val("dec"), question: val("q").slice(0, 400), ownerRole: val("owner").slice(0, 120), reviewOn: val("on") });
    });
    return add.length ? { add: add } : { error: "Nothing is chosen to add." };
  }
  function applySet(cs) {
    var beforeJ = JSON.stringify(P().get()), next = JSON.parse(beforeJ);
    next.fundingReviews = (next.fundingReviews || []).concat(cs.add);
    P().set(next); var ok = P().save(); P().render();
    applied = { before: beforeJ, after: JSON.stringify(P().get()) };
    return ok;
  }
  function result(cs, ok) {
    var b = box();
    b.innerHTML = H2 + '<div class="cs-note cs-note--example" role="status"><p class="cs-note__label">' + (ok ? "Added to your funding review" : "Added, not saved") + "</p><p>Added " + plural(cs.add.length, "route") + " to look into, under “Paying for protection”. Who pays for each action is unchanged, and nothing was applied for.</p>" +
      (ok ? "" : "<p><b>This browser could not save the plan. Download the editable file before leaving.</b></p>") +
      '<p class="cp-btns"><a class="btn btn--sm" href="#plan-fin" data-fr-goto>Review the funding routes</a> <button type="button" class="btn btn--sm btn--ghost" data-fr-undo>Undo</button></p></div>';
    b.focus();
  }
  function undo() {
    var b = box(); if (!applied) return;
    if (JSON.stringify(P().get()) !== applied.after || elsewhere) {
      b.querySelector("[data-fr-undo]").outerHTML = '<span class="cp-err">The plan has changed since these were added, so undo is not available. Remove a route under “Paying for protection” instead.</span>'; return;
    }
    P().set(JSON.parse(applied.before)); P().save(); P().render(); applied = null;
    b.innerHTML = H2 + '<p class="cs-note cs-note--example" role="status"><span class="cs-note__label">Undone</span> Your plan is as it was.</p>'; b.focus();
  }

  /* ---------------- inside "Paying for protection": the routes under review ---------------- */
  function listHTML() {
    var p = P().get(), rs = reviews(p), loaded = !!REF;
    var item = function (r) {
      var x = r.reference ? resolve(r.reference) : null, closed = x && x.closed;
      var name = r.reference ? (x ? '<a href="' + esc(x.page.replace(SITE, "")) + '">' + esc(x.name) + "</a>" : loaded ? esc(r.reference.id) + ' <em class="fr-gone">no longer in the published collection</em>' : esc(r.reference.id)) : esc(r.costItem || ROUTE_NAME[r.routeKind] || "A route of your own");
      return '<li class="fr-item" data-fr-id="' + esc(r.id) + '"><p class="fr-item__h"><b>' + name + "</b>" + (x ? ' <span class="fr-item__s">' + esc(x.issuer) + " · " + esc(x.status) + (x.ver ? " · " + esc(x.ver) : "") + "</span>" : r.reference ? "" : ' <span class="fr-item__s">' + esc(ROUTE_NAME[r.routeKind] || "") + "</span>") + "</p>" +
        '<div class="fr-grid"><label>Cost ' + selectNeed("need", r.needId).replace("<select ", '<select data-fr-f="needId" ') + "</label>" +
        '<label>Action ' + selectLever("lever", r.leverId || "").replace("<select ", '<select data-fr-f="leverId" ') + "</label>" +
        '<label>Next decision ' + selectDec("dec", r.decision, closed).replace("<select ", '<select data-fr-f="decision" ') + "</label>" +
        '<label>Who looks into it <input type="text" data-fr-f="ownerRole" maxlength="120" value="' + esc(r.ownerRole) + '"></label>' +
        '<label>Look again on <input type="date" data-fr-f="reviewOn" value="' + esc(r.reviewOn) + '"></label>' +
        '<label class="fr-wide">Question <input type="text" data-fr-f="question" maxlength="400" value="' + esc(r.question) + '"></label></div>' +
        '<p class="fr-item__a"><button type="button" class="link" data-fr-remove="' + esc(r.id) + '">Remove this route</button></p></li>';
    };
    return '<div class="fr-box" id="funding-routes"><p class="plan-ladder__k">Funding routes under review</p>' +
      '<p class="plan-step__hint">Routes to look into for these costs: a department’s budget, a programme, a call or another route. A route under review is not money secured, and it does not change who pays for an action.</p>' +
      (rs.length ? '<ul class="fr-list">' + rs.map(item).join("") + "</ul>" : '<p class="fr-none">No route under review yet. Find one on <a href="/opportunities/?view=funding">Heat Opportunities</a> or in the <a href="/heat-economy/money/#landscape">funding landscape</a>, or add one of your own.</p>') +
      '<details class="fr-own"><summary>Add a route of your own</summary><div class="fr-grid">' +
      '<label>What it would pay for <input type="text" data-fr-own="costItem" maxlength="200" placeholder="e.g. clinic staff overtime in May and June"></label>' +
      '<label>Route <select data-fr-own="routeKind">' + ROUTE.filter(function (d) { return d[0] !== "call" && d[0] !== "programme"; }).map(function (d) { return '<option value="' + d[0] + '">' + esc(d[1]) + "</option>"; }).join("") + "</select></label>" +
      '<label>Cost ' + selectNeed("own-need", "").replace("<select ", '<select data-fr-own="needId" ') + "</label>" +
      '<label>Action ' + selectLever("own-lever", "").replace("<select ", '<select data-fr-own="leverId" ') + "</label>" +
      '<label>Next decision ' + selectDec("own-dec", "budget", false).replace("<select ", '<select data-fr-own="decision" ') + "</label>" +
      '<label>Who looks into it <input type="text" data-fr-own="ownerRole" maxlength="120"></label>' +
      '<label class="fr-wide">Question <input type="text" data-fr-own="question" maxlength="400"></label></div>' +
      '<p><button type="button" class="btn btn--sm btn--ghost" data-fr-own-add>Add this route</button></p></details>' +
      (rs.length || ((p.finance || {}).needs && Object.keys(p.finance.needs).length) ? '<p><button type="button" class="btn btn--sm" data-fr-note>Prepare a funding decision note</button></p>' : "") +
      '<p class="fr-st" role="status"></p></div>';
  }
  var H = window.CS_PLAN_HOOKS = window.CS_PLAN_HOOKS || {};
  H.finExtra = function () { return P() ? listHTML() : ""; };
  H.finText = function () {
    var rs = reviews(); if (!rs.length) return [];
    var L = ["", "FUNDING ROUTES UNDER REVIEW (not money secured)"];
    rs.forEach(function (r) { var x = r.reference ? resolve(r.reference) : null;
      L.push("- " + (x ? x.name + " (" + x.issuer + "; " + x.status + ")" : r.reference ? r.reference.id + " (no longer in the published collection)" : (r.costItem || "A route of your own") + " (" + (ROUTE_NAME[r.routeKind] || "") + ")"));
      L.push("   Cost: " + needName(r.needId) + (r.leverId ? ". Action: " + leverTitle(r.leverId) : "") + ". Next decision: " + (DEC_NAME[r.decision] || "") + (r.ownerRole ? ". Who: " + r.ownerRole : "") + (r.reviewOn ? ". Look again on " + r.reviewOn : ""));
      if (r.question) L.push("   Question: " + r.question); });
    return L;
  };
  var prevPrint = H.printExtra;
  H.printExtra = function (h) {
    var before = typeof prevPrint === "function" ? (prevPrint(h) || "") : "", rs = reviews(); if (!rs.length) return before;
    return before + "<h2>Funding routes under review</h2><table><thead><tr><th>Route</th><th>Cost and action</th><th>Next decision</th><th>Question</th></tr></thead><tbody>" +
      rs.map(function (r) { var x = r.reference ? resolve(r.reference) : null;
        return "<tr><td><strong>" + h(x ? x.name : r.reference ? r.reference.id : (r.costItem || "A route of your own")) + "</strong><br><span class=\"note\">" + h(x ? x.issuer + " · " + x.status : ROUTE_NAME[r.routeKind] || "") + "</span></td><td>" + h(needName(r.needId)) + (r.leverId ? "<br>" + h(leverTitle(r.leverId)) : "") + "</td><td>" + h(DEC_NAME[r.decision] || "") + (r.ownerRole ? "<br>" + h(r.ownerRole) : "") + (r.reviewOn ? "<br>" + h(r.reviewOn) : "") + '</td><td class="' + (r.question ? "" : "gap") + '">' + h(r.question || "Not set") + "</td></tr>"; }).join("") +
      '</tbody></table><p class="note">A route under review is not money secured. Check the original terms before acting.</p>';
  };
  // removing an action keeps its funding routes, unlinked, and offers to remove them too
  H.leverRemoved = function (lv) {
    var p = P().get(), rs = reviews(p).filter(function (r) { return r.leverId === lv; }); if (!rs.length) return;
    rs.forEach(function (r) { r.leverId = null; }); P().save(); P().render();
    var st = document.querySelector("[data-pl-status]") || document.querySelector(".fr-st");
    if (st) st.innerHTML = plural(rs.length, "funding route") + " linked to that action " + (rs.length === 1 ? "stays" : "stay") + " under review, now without an action. <button type=\"button\" class=\"link\" data-fr-drop=\"" + rs.map(function (r) { return r.id; }).join(",") + "\">Remove " + (rs.length === 1 ? "it" : "them") + " too</button>";
  };
  // one open financing question for the Phase 3 meeting brief, when one exists
  window.CS_FUND_OPEN = function () {
    var r = reviews().filter(function (x) { return x.question && x.decision !== "pass"; })[0]; if (!r) return [];
    var x = r.reference ? resolve(r.reference) : null;
    return [{ t: "Financing" + (x ? " (" + x.name + ")" : "") + ": " + dot(r.question) }];
  };

  /* ---------------- the funding decision note ---------------- */
  var nb = function () { return document.getElementById("funding-note"); };
  var picked = null;
  function model() {
    var p = P().get(), rs = reviews(p).filter(function (r) { return !picked || picked.indexOf(r.id) > -1; }), refs = [], ref = function (label, url) { if (!url) return 0; for (var i = 0; i < refs.length; i++) if (refs[i].url === url) return i + 1; refs.push({ label: label, url: url }); return refs.length; };
    var fin = (p.finance || {}).needs || {}, costs = NEEDS.filter(function (n) { return (fin[n[0]] || {}).route || rs.some(function (r) { return r.needId === n[0]; }); });
    var dec = rs.filter(function (r) { return r.decision !== "pass"; }).map(function (r) { var x = r.reference ? resolve(r.reference) : null;
      return { t: (DEC_NAME[r.decision] || "") + ": " + (x ? x.name : r.costItem || ROUTE_NAME[r.routeKind] || "a route of our own") + (r.ownerRole ? ". Who looks into it: " + stop(r.ownerRole) : "") + (r.reviewOn ? ". By " + r.reviewOn : "") + (r.question ? ". Question: " + dot(r.question) : ".") }; });
    var routes = rs.map(function (r) { var x = r.reference ? resolve(r.reference) : null;
      if (!x) return { t: (r.reference ? r.reference.id + ": no longer in the published collection, so it is not described here" : (r.costItem || "A route of our own") + " (" + (ROUTE_NAME[r.routeKind] || "") + ")") + ". For: " + needName(r.needId) + (r.leverId ? ", " + leverTitle(r.leverId) : "") + "." };
      var n1 = ref(x.issuer + ": " + x.name + " (official terms)", x.official), n2 = ref("Common Shade: " + x.name, x.page);
      return { t: x.name + ", " + x.issuer + ". " + x.purpose + ". " + x.status + (x.ver ? " (" + x.ver.toLowerCase() + ")" : "") + ". " + x.terms + (x.deadline ? ". " + x.deadline : "") + ". For: " + needName(r.needId) + (r.leverId ? ", " + leverTitle(r.leverId) : "") + (r.decision === "pass" ? ". Passed over for now" : "") + ".", r: [n1, n2].filter(Boolean) }; });
    var uncovered = NEEDS.filter(function (n) { return !(fin[n[0]] || {}).route && !reviews(p).some(function (r) { return r.needId === n[0] && r.decision !== "pass"; }); }).map(function (n) { return { t: n[1] + ": no route recorded and none under review." }; });
    var unpaid = p.levers.filter(function (id) { return P().lever(id) && (!(p.rows[id] || {}).payer || p.rows[id].payer === (P().payers || [])[0]); }).map(function (id) { return { t: leverTitle(id) + ": nobody named to pay yet." }; });
    ref("Common Shade, Plan a response (workbook)", SITE + "/plan/");
    return { title: "Funding decision note: " + (p.place || "draft"), status: "Working draft for discussion", date: today(),
      sections: [
        { h: "What this note covers", items: [{ t: "Working draft for discussion. A route under review is not money secured, and nothing here is an application or an award." }, { t: "Place: " + (p.place || "not set") + "." },
          { t: costs.length ? "Costs to cover: " + costs.map(function (n) { return n[1]; }).join("; ") + "." : "Costs to cover: not yet set in the plan." }] },
        { h: "Decision for the meeting", items: dec.length ? dec : [{ t: "No decision recorded on the routes chosen." }] },
        { h: "Routes considered", items: routes.length ? routes : [{ t: "No route chosen for this note." }] },
        { h: "Still uncovered", items: uncovered.concat(unpaid).length ? uncovered.concat(unpaid) : [{ t: "Every cost in the plan has a route recorded or under review." }] },
        { h: "Check the original terms", refs: true }
      ], refs: refs };
  }
  function noteHTML(m) {
    var item = function (x) { return "<li>" + esc(x.t) + (x.r && x.r.length ? " <sup>[" + x.r.join(", ") + "]</sup>" : "") + "</li>"; };
    return '<p class="cp-brief__k">' + esc(m.status) + " · " + esc(m.date) + '</p><h2 class="cp-h" id="fr-note-h">' + esc(m.title) + "</h2>" +
      m.sections.map(function (s, i) { return '<h3 class="cp-brief__h">' + String.fromCharCode(65 + i) + ". " + esc(s.h) + "</h3>" + (s.refs ? '<ol class="cp-brief__refs">' + m.refs.map(function (r) { return "<li>" + esc(r.label) + ". " + esc(r.url) + "</li>"; }).join("") + "</ol>" : '<ul class="cp-brief__ul">' + s.items.map(item).join("") + "</ul>"); }).join("") +
      '<p class="cp-brief__note">Made with Common Shade from this plan. Statuses are as of ' + esc(m.date) + "; check the original terms before acting. Amounts are as each listing publishes them, never added together.</p>";
  }
  function noteText(m) {
    var L = [m.title.toUpperCase(), m.status + " · " + m.date, ""];
    m.sections.forEach(function (s, i) { L.push(String.fromCharCode(65 + i) + ". " + s.h.toUpperCase()); if (s.refs) m.refs.forEach(function (r, j) { L.push("[" + (j + 1) + "] " + r.label + ". " + r.url); }); else s.items.forEach(function (x) { L.push("- " + x.t + (x.r && x.r.length ? " [" + x.r.join(", ") + "]" : "")); }); L.push(""); });
    return L.join("\n");
  }
  function note() {
    var b = nb(); if (!b) return;
    var go = function () {
      var rs = reviews(); if (!picked) picked = rs.map(function (r) { return r.id; });
      var pick = rs.length ? '<fieldset class="fr-pick"><legend>Routes to include</legend>' + rs.map(function (r) { var x = r.reference ? resolve(r.reference) : null;
        return '<label class="cp-radio"><input type="checkbox" data-fr-pick="' + esc(r.id) + '"' + (picked.indexOf(r.id) > -1 ? " checked" : "") + "> <span>" + esc(x ? x.name : r.reference ? r.reference.id : r.costItem || ROUTE_NAME[r.routeKind]) + "</span></label>"; }).join("") + "</fieldset>" : "";
      b.innerHTML = pick + '<div class="cp-brief__sheet">' + noteHTML(model()) + "</div>" +
        '<p class="cp-btns cp-brief__tools"><button type="button" class="btn btn--sm" data-fr-print>Print or save PDF</button> <button type="button" class="btn btn--sm btn--ghost" data-fr-copy>Copy decision note</button> <button type="button" class="btn btn--sm btn--ghost" data-pl-act="save">Download editable plan</button> <a class="btn btn--sm btn--ghost" href="#plan-fin" data-fr-close>Return to plan</a></p>' +
        '<p class="cp-brief__priv">This note is made in your browser. Nothing is sent to Common Shade: printing or copying shares only what you choose to pass on.</p><p class="cp-brief__st" role="status"></p>';
      b.hidden = false; b.scrollIntoView({ block: "start" }); b.focus({ preventScroll: true });
    };
    load().then(go, go);
  }

  /* ---------------- events ---------------- */
  var save = function () { P().save(); P().summary(); };
  document.addEventListener("change", function (e) {
    var t = e.target; if (!t || !t.closest) return;
    if (t.hasAttribute("data-fr-pick")) { var id = t.getAttribute("data-fr-pick"); picked = picked.filter(function (x) { return x !== id; }); if (t.checked) picked.push(id); var s = nb().querySelector(".cp-brief__sheet"); if (s) s.innerHTML = noteHTML(model()); return; }
    var f = t.getAttribute("data-fr-f"), li = t.closest("[data-fr-id]"); if (!f || !li) return;
    var r = reviews().filter(function (x) { return x.id === li.getAttribute("data-fr-id"); })[0]; if (!r) return;
    var v = t.value; if (f === "leverId") v = v || null; if (f === "reviewOn" && v && !/^\d{4}-\d{2}-\d{2}$/.test(v)) v = "";
    r[f] = typeof v === "string" ? v.slice(0, f === "question" ? 400 : 120) : v; save();
  });
  document.addEventListener("input", function (e) {
    var t = e.target, f = t && t.getAttribute && t.getAttribute("data-fr-f"); if (!f || (f !== "question" && f !== "ownerRole")) return;
    var li = t.closest("[data-fr-id]"), r = li && reviews().filter(function (x) { return x.id === li.getAttribute("data-fr-id"); })[0]; if (!r) return;
    r[f] = t.value.slice(0, f === "question" ? 400 : 120); P().save();
  });
  document.addEventListener("click", function (e) {
    var t = e.target.closest && e.target.closest("[data-fr-apply],[data-fr-cancel],[data-fr-undo],[data-fr-goto],[data-fr-remove],[data-fr-drop],[data-fr-own-add],[data-fr-note],[data-fr-print],[data-fr-copy],[data-fr-close]");
    if (!t) return;
    if (t.hasAttribute("data-fr-apply")) {
      if (busy || !R) return; busy = true; t.disabled = true;
      var cs = elsewhere ? { error: "This plan was changed in another tab or window, so nothing was added. Reload this page to see the latest plan, then review the routes again." } : changeSet(), err = box().querySelector(".cp-err");
      if (cs.error) { err.textContent = cs.error; err.hidden = false; busy = false; t.disabled = false; return; }
      var ok = applySet(cs); consume(); R = null; result(cs, ok); busy = false; return;
    }
    if (t.hasAttribute("data-fr-cancel")) { consume(); R = null; box().innerHTML = H2 + '<p role="status">Nothing changed. <a href="/opportunities/?view=funding">Back to Heat Opportunities</a></p>'; box().focus(); return; }
    if (t.hasAttribute("data-fr-undo")) { undo(); return; }
    if (t.hasAttribute("data-fr-goto")) { var d = document.querySelector(".plan-fin"); if (d) d.open = true; return; }
    if (t.hasAttribute("data-fr-remove") || t.hasAttribute("data-fr-drop")) {
      var ids = (t.getAttribute("data-fr-remove") || t.getAttribute("data-fr-drop")).split(","), p = P().get();
      p.fundingReviews = reviews(p).filter(function (r) { return ids.indexOf(r.id) < 0; }); if (!p.fundingReviews.length) delete p.fundingReviews;
      P().save(); P().render(); var st = document.querySelector(".fr-st"); if (st) st.textContent = "Route removed from the funding review. Nothing else in the plan changed."; return;
    }
    if (t.hasAttribute("data-fr-own-add")) {
      var box2 = t.closest(".fr-own"), g = function (k) { var el = box2.querySelector('[data-fr-own="' + k + '"]'); return el ? el.value : ""; }, p2 = P().get();
      if (!g("costItem").trim() && !g("question").trim()) { var st2 = document.querySelector(".fr-st"); if (st2) st2.textContent = "Say what the route would pay for, or the question to answer, then add it."; return; }
      p2.fundingReviews = reviews(p2).concat([{ id: uid(), leverId: g("leverId") || null, solutionId: null, needId: g("needId"), routeKind: g("routeKind") || "other", reference: null, costItem: g("costItem").slice(0, 200), decision: g("decision") || "budget", question: g("question").slice(0, 400), ownerRole: g("ownerRole").slice(0, 120), reviewOn: "" }]);
      P().set(p2); P().save(); P().render(); var st3 = document.querySelector(".fr-st"); if (st3) st3.textContent = "Route added to the funding review. Who pays for each action is unchanged."; return;
    }
    if (t.hasAttribute("data-fr-note")) { picked = null; note(); return; }
    if (t.hasAttribute("data-fr-close")) { nb().hidden = true; var fd = document.querySelector(".plan-fin"); if (fd) fd.open = true; return; }
    var b = nb(), st4 = b && b.querySelector(".cp-brief__st");
    if (t.hasAttribute("data-fr-copy")) {
      var txt = noteText(model());
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function () { if (st4) st4.textContent = "Decision note copied."; }, function () { if (st4) st4.textContent = "Could not copy. Use “Print or save PDF” instead."; });
      else if (st4) st4.textContent = "Could not copy. Use “Print or save PDF” instead.";
      return;
    }
    if (t.hasAttribute("data-fr-print")) {
      var sheet = b.querySelector(".cp-brief__sheet"), wrap = document.createElement("div"); wrap.id = "cp-print"; wrap.innerHTML = sheet.innerHTML; document.body.appendChild(wrap);
      var root = document.documentElement; root.classList.add("cp-printing");
      var done = function () { root.classList.remove("cp-printing"); wrap.remove(); window.removeEventListener("afterprint", done); };
      window.addEventListener("afterprint", done); window.print();
    }
  });

  /* ---------------- start ---------------- */
  var prevBoot = H.boot;
  function start() {
    if (!P()) return;
    if (window.CS_PLAN_CONFLICT === "funding") review(null);
    else { var route = parseRoute(location.hash); if (route) review(route); }
    // the plan drew itself before this script was read: draw it again so the routes show, keeping "Paying for protection"
    // open or closed as it was; with routes saved, read the published collection once so names and statuses show
    var redraw = function () { var d = document.querySelector(".plan-fin"), open = d && d.open; P().render(); var d2 = document.querySelector(".plan-fin"); if (d2 && open) d2.open = true; };
    redraw();
    if (reviews().length) load().then(redraw, function () {});
  }
  H.boot = function () { if (typeof prevBoot === "function") prevBoot(); start(); };
  if (window.CS_PLAN_BOOTED) start();
  window.CS_FUNDING_REVIEW = { parseRoute: parseRoute, model: function () { return model(); }, text: function () { return noteText(model()); }, load: load };
}());
