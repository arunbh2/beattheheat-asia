/* Common Shade: My Common Shade (/my/). Reads what this browser saved, never sends it anywhere, and never writes the plan
   (bth-plan-v1): the plan is read through the shared classifier (window.CS_PLAN_STATE, from /plan-state.js, loaded before this script).
   Stores read: cs-my-v1 (written here and by /save.js), cs-opp-saved, cs-opp-searches, cs-signals-saved, cs-path,
   cs-path-seen, cs-national-workbook (presence only). Public files read on demand: /my/projection.json, and only when
   something of that kind is saved, /opportunities/opportunities.json (with the shared deadline rules) and
   /signals/records.json. Rules live in my/core.js (CS_MY), shared with the checks. The clock can be set before the
   script runs (window.CS_MY_NOW, a civil date) so the checks can test dates; nothing else reads it. */
(function () {
  "use strict";
  var M = window.CS_MY, root = document.querySelector(".my");
  if (!M || !root) return;
  var NOW = typeof window.CS_MY_NOW === "string" && M.civil(window.CS_MY_NOW) ? new Date(+window.CS_MY_NOW.slice(0, 4), +window.CS_MY_NOW.slice(5, 7) - 1, +window.CS_MY_NOW.slice(8, 10), 12).getTime() : Date.now();
  var TODAY = M.today(NOW);
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;" }[c]; }); };
  var canStore = true;
  function get(k) { try { return localStorage.getItem(k); } catch (e) { canStore = false; return null; } }
  function set(k, v) { try { if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); return true; } catch (e) { canStore = false; return false; } }
  function list(k) { var t = get(k); if (!t) return []; try { var a = JSON.parse(t); return Array.isArray(a) ? a.filter(function (x) { return typeof x === "string"; }) : []; } catch (e) { return []; } }
  function setList(k, a) { return set(k, a.length ? JSON.stringify(a) : null); }
  function json(k) { var t = get(k); if (!t) return null; try { return JSON.parse(t); } catch (e) { return null; } }

  var my, ps, rawPlan, plan, src = {}, H = null, model = null;
  var loads = { projection: null, opps: null, signals: null };

  function read() {
    var r = M.readStore(get(M.KEY)); my = r.store; my._state = r.state;
    rawPlan = get("bth-plan-v1");
    ps = window.CS_PLAN_STATE ? window.CS_PLAN_STATE.read(rawPlan) : { state: rawPlan ? "malformed" : "none" };
    plan = null; if (ps.state === "work" || ps.state === "empty") { try { plan = JSON.parse(rawPlan); } catch (e) { plan = null; } }
    return { opp: list("cs-opp-saved"), searches: list("cs-opp-searches").filter(function (q) { return M.validId("search", q); }), signals: list("cs-signals-saved") };
  }
  // a store this page cannot read (broken, or from a newer version) is never overwritten until the reader chooses to start again
  function locked() { return my._state === "malformed" || my._state === "unsupported"; }
  function saveMy() { if (locked()) return false; var o = { version: my.version, refs: my.refs, reviewed: my.reviewed, preferences: my.preferences }; return set(M.KEY, JSON.stringify(o)); }

  // ---- loading the public files, each on its own, each with its own failure ----
  function fetchJson(url) { return fetch(url, { credentials: "same-origin" }).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }); }
  function script(url) { return new Promise(function (ok, no) { var s = document.createElement("script"); s.src = url; s.onload = ok; s.onerror = no; document.head.appendChild(s); }); }
  var V = (document.querySelector('script[src*="/my/my.js?v="]') || { src: "" }).src.replace(/.*\?v=/, "") || "1";
  function need(saved) {
    var any = my.refs.length || saved.opp.length || saved.searches.length || saved.signals.length;
    var p = [];
    if (any && !loads.projection) loads.projection = fetchJson("/my/projection.json").then(function (j) { if (j.format !== "common-shade-my-projection") throw new Error("format"); src.projection = j; }, function () { loads.projection = null; src.projectionFailed = true; });
    if ((saved.opp.length || saved.searches.length) && !loads.opps) loads.opps = Promise.all([
      window.HubCore ? 0 : (window.FundCore ? Promise.resolve() : script("/heat-economy/funding-core.js?v=" + V)).then(function () { return window.HubCore ? 0 : script("/opportunities/hub-core.js?v=" + V); }),
      fetchJson("/opportunities/opportunities.json")]).then(function (r) { H = window.HubCore; if (!H) throw new Error("rules"); src.opps = {}; r[1].items.forEach(function (it) { src.opps[it.id] = it; }); src.oppItems = r[1].items; }, function () { loads.opps = null; src.oppsFailed = true; });
    if (saved.signals.length && !loads.signals) loads.signals = fetchJson("/signals/records.json").then(function (j) { src.signals = {}; j.records.forEach(function (r) { src.signals[r.id] = r; }); }, function () { loads.signals = null; src.signalsFailed = true; });
    [loads.projection, loads.opps, loads.signals].forEach(function (x) { if (x) p.push(x); });
    return Promise.all(p);
  }

  // ---- the model: every saved item, its record (or why it has none), its changes ----
  function cityRec(id) { var c = src.projection && src.projection.cities[id]; return c ? { name: c.n, hap: c.hap, title: c.n + (c.c ? ", " + c.c : "") } : null; }
  function title(type, id) {
    var P = src.projection;
    if (type === "city") { var c = cityRec(id); return c && c.title; }
    if (type === "solution") return P && P.solutions[id] && P.solutions[id].n;
    if (type === "org") return P && P.orgs[id] && P.orgs[id].n;
    if (type === "cycle") return P && P.cycles[id] && P.cycles[id].n;
    if (type === "programme") return P && P.programmes[id] && P.programmes[id].n;
    if (type === "opportunity") return src.opps && src.opps[id] && src.opps[id].title;
    if (type === "signal") return src.signals && src.signals[id] && src.signals[id].title;
    if (type === "search") return searchName(id);
    return "";
  }
  function failed(type) { return type === "opportunity" || type === "search" ? !src.opps : type === "signal" ? !src.signals : !src.projection; }
  function searchName(q) {
    var parts = q.replace(/^\?/, "").split("&").filter(Boolean).map(function (kv) { var a = kv.split("="); var v = ""; try { v = decodeURIComponent((a[1] || "").replace(/\+/g, " ")); } catch (e) { v = a[1] || ""; } if (a[0] === "view" && v === "open") return ""; if (a[0] === "country" && H && H.cnameOf) v = H.cnameOf(v) || v; return a[0] === "q" ? "“" + v + "”" : v; }).filter(Boolean);
    return parts.length ? "Search: " + parts.join(" · ") : "Search: all current listings";
  }
  function record(type, id) {
    var P = src.projection;
    if (type === "city") return cityRec(id);
    if (type === "opportunity") return src.opps && src.opps[id];
    if (type === "signal") return src.signals && src.signals[id];
    if (type === "search") { if (!src.opps) return null; var s = H.readState(id); return { ids: H.dedupe(src.oppItems).filter(function (it) { return H.matchKind(it, s, NOW); }).map(function (it) { return it.id; }).sort() }; }
    var map = { solution: "solutions", org: "orgs", cycle: "cycles", programme: "programmes" }[type];
    return P && P[map][id] || null;
  }
  function entriesFor(type, id) {
    if (!src.projection) return [];
    var k = M.ref(type, id); return src.projection.entries.filter(function (e) { return e.t.indexOf(k) > -1; });
  }

  function build(saved) {
    var items = [];
    my.refs.forEach(function (r) { items.push({ type: r.type, id: r.id }); });
    saved.opp.forEach(function (id) { if (M.validId("opportunity", id)) items.push({ type: "opportunity", id: id }); });
    saved.signals.forEach(function (id) { if (M.validId("signal", id)) items.push({ type: "signal", id: id }); });
    saved.searches.forEach(function (q) { items.push({ type: "search", id: q }); });
    var compare = my.preferences.compare !== false, wrote = false, changes = [], unchecked = 0, listings = [];
    items.forEach(function (it) {
      it.href = M.path(it.type, it.id); it.key = M.ref(it.type, it.id);
      if (failed(it.type)) { it.state = "unread"; unchecked++; return; }
      var rec = record(it.type, it.id);
      if (!rec) { it.state = "gone"; return; }
      it.state = "ok"; it.title = title(it.type, it.id) || it.id; it.rec = rec;
      if (it.type === "opportunity") {
        it.facts = M.listingFacts(rec, H, NOW);
        var v = H.verification(rec, NOW), dl = M.deadlineState(rec, TODAY);
        it.notice = rec.withdrawn ? "withdrawn" : v.status === "conflicting" ? "conflicting" : dl;
        it.check = v.status === "review-due";
        if (dl === "soon" && !rec.withdrawn) listings.push({ title: it.title, href: it.href, boundary: "Deadline " + (M.days(TODAY, rec.deadline.date) === 0 ? "today" : "on " + M.say(rec.deadline.date)) + ": " + it.title });
        else if (it.notice === "withdrawn" || it.notice === "conflicting") listings.push({ title: it.title, href: it.href, boundary: (it.notice === "withdrawn" ? "Withdrawn by its provider: " : "Conflicting information on: ") + it.title });
      }
      if (it.type === "signal") it.check = M.civil(rec.review_due) && M.days(TODAY, rec.review_due) <= 0;
      if (!compare) return;
      var cur = it.type === "search" ? {} : M.fields(it.type, rec, H, NOW) || {};
      var ents = it.type === "search" ? rec.ids : entriesFor(it.type, it.id).map(function (e) { return e.id; });
      var base = my.reviewed[it.key];
      var ch = [];
      if (!base) { base = my.reviewed[it.key] = { schema: M.SCHEMA, asOf: TODAY, fields: cur, entryIds: ents }; it.tracking = TODAY; wrote = true; }
      it.asOf = base.asOf;
      M.diff(base.fields, cur).forEach(function (f) { ch.push({ label: M.labelFor(it.type, f), text: M.FIELD[f] || f }); });
      var fresh = ents.filter(function (e) { return base.entryIds.indexOf(e) < 0; });
      if (it.type === "search" && fresh.length) ch.push({ label: "New on Common Shade", text: fresh.length === 1 ? "one listing now matches this search" : fresh.length + " listings now match this search", ids: fresh });
      else fresh.forEach(function (e) { var en = src.projection.entries.filter(function (x) { return x.id === e; })[0]; if (en) ch.push({ label: "New on Common Shade", text: en.title + " (" + M.say(en.added) + ")" }); });
      var seen = base.fields._notice || "";
      if (it.notice && it.notice !== seen) ch.push({ label: it.notice === "passed" ? "Deadline passed" : it.notice === "soon" ? "Deadline approaching" : "Terms changed", text: it.notice === "withdrawn" ? "withdrawn by its provider" : it.notice === "conflicting" ? "the sources disagree; check the official listing" : M.say(it.rec.deadline.date) });
      if (it.check && base.fields._check !== "check") ch.push({ label: "Check due", text: it.type === "signal" ? "Common Shade's next check of this record is due" : "Common Shade's next check of this listing against its official page is due" });
      if (ch.length) { it.changes = ch; changes.push(it); }
      if (it.tracking) base.fields = Object.assign({}, cur);
    });
    if (wrote && canStore && !locked()) saveMy();
    var followups = (ps.due || []).map(function (d) { return { id: d.id, date: d.reviewOn, group: M.group(d.reviewOn, TODAY), decision: d.decision || "" }; });
    var pathM = null, pid = json("cs-path");
    if (typeof pid === "string" && src.projection) { var p = src.projection.paths.filter(function (x) { return x.id === pid; })[0]; if (p) { var seenP = (json("cs-path-seen") || {})[p.id] || []; var next = p.stops.filter(function (u) { return seenP.indexOf(u) < 0; })[0] || p.stops[0]; pathM = { label: p.label, href: next }; } }
    else if (typeof pid === "string" && !src.projection) pathM = null;
    var own = items.filter(function (i) { return i.state === "ok" && M.OWN.indexOf(i.type) > -1; });
    var recent = own[own.length - 1] || items.filter(function (i) { return i.state === "ok"; }).slice(-1)[0];
    return { items: items, changes: changes, unchecked: unchecked, followups: followups, listings: listings, plan: ps, path: pathM, review: changes.length > 0, recent: recent ? { title: recent.title, href: recent.href } : null };
  }

  // ---- rendering ----
  function show(sel, on) { var e = $(sel); if (e) e.hidden = !on; }
  function retry() { return '<button type="button" class="my-btn" data-my-retry>Retry</button>'; }
  function renderNext(m) {
    var a = M.primary(m), box = $("[data-my-next]");
    var first = a.kind === "first" && !m.items.length && ps.state !== "work";
    show("[data-my-first]", first);
    box.innerHTML = a.kind === "first" ? "" : '<p class="my-next__k">Where you left off</p><p class="my-next__t">' + esc(a.label) + '</p><p><a class="my-btn my-btn--go" href="' + esc(a.href) + '">' + esc(a.go) + "</a></p>";
    box.hidden = a.kind === "first";
  }
  function planLine() {
    if (ps.state === "work") {
      var what = ps.kind === "actions" ? (ps.levers === 1 ? "A plan with one action chosen" : "A plan with " + ps.levers + " actions chosen") : ps.kind === "finance" ? "A funding review: ways to pay for protection, with no actions chosen yet" : ps.kind === "place" ? "A plan with a place chosen" : "A plan with answers in it";
      return '<div class="my-row"><p class="my-row__t">' + esc(what) + '</p><p><a class="my-btn my-btn--go" href="' + (ps.kind === "finance" ? "/plan/#plan-fin" : "/plan/") + '">' + (ps.kind === "finance" ? "Continue your funding review" : "Continue your plan") + "</a></p></div>";
    }
    if (ps.state === "malformed" || ps.state === "unsupported") return '<div class="my-row my-row--warn"><p class="my-row__t">A plan saved in this browser could not be read here' + (ps.state === "unsupported" ? " (it was saved by a newer version of the plan page)" : "") + '. Nothing has been changed.</p><p class="my-acts"><button type="button" class="my-btn" data-my-rescue>Download it as a file</button><a class="my-btn" href="/plan/">Open the plan page</a></p></div>';
    return '<div class="my-row"><p class="my-row__t">No plan in this browser yet.</p><p><a class="my-btn" href="/plan/">Open or start a plan</a></p></div>';
  }
  // A heat investment assessment (cs-heat-assessment-v1), read with the assessment's own classifier (/plan/investment/core.js,
  // readStore): a row only when an assessment holds an answer, resumed at the page it was last saved from (a route the
  // classifier has already checked). An untouched blank never claims "in progress"; a broken store is named, never changed.
  function heatAssessment() {
    var raw = get("cs-heat-assessment-v1"), A = window.CS_HIA; if (!raw || !A) return null;
    var st = A.readStore(raw);
    if (st.state === "malformed" || st.state === "unsupported") return { t: "A heat investment assessment saved in this browser could not be read here. Nothing has been changed.", href: "/plan/investment/" };
    if (st.state !== "work") return null;
    var n = st.list.filter(A.started).length;
    return { t: n === 1 ? "A heat investment assessment in progress." : "Heat investment assessments in progress, " + n + " in this browser.", href: st.last ? st.last.route : "/plan/investment/" };
  }
  function renderWork(m) {
    var h = planLine();
    if (m.followups.length) {
      h += '<h3 class="my-h3">Funding follow-ups in your plan</h3><ul class="my-list">' + m.followups.map(function (f) {
        return '<li><span class="my-tag' + (f.group === "overdue" ? " my-tag--due" : "") + '">' + esc(f.group ? M.GROUP[f.group] : "Later") + "</span> " + esc(f.decision ? f.decision.slice(0, 140) : "A funding follow-up") + ' <span class="my-muted">(' + esc(M.say(f.date)) + ')</span></li>';
      }).join("") + '</ul><p><a href="/plan/#plan-fin">Open your funding review</a></p>';
    }
    var ha = heatAssessment(); if (ha) h += '<div class="my-row"><p class="my-row__t">' + esc(ha.t) + '</p><p><a class="my-btn" href="' + esc(ha.href) + '">Continue where you left off</a></p></div>';
    if (get("cs-national-workbook")) h += '<div class="my-row"><p class="my-row__t">A national heat plan workbook in progress.</p><p><a class="my-btn" href="/plan/national/">Open the workbook</a></p></div>';
    $("[data-my-work]").innerHTML = h;
  }
  function renderChanges(m) {
    var box = $("[data-my-changes]"), h = "";
    if (my.preferences.compare === false) { box.innerHTML = '<p>Comparisons are off, so no changes are tracked. <button type="button" class="my-btn" data-my-compare="on">Turn comparisons on</button></p>'; return; }
    var due = m.followups.filter(function (f) { return f.group; });
    due.forEach(function (f) { h += '<div class="my-chg"><p><span class="my-tag my-tag--due">Your follow-up</span> ' + esc(M.GROUP[f.group]) + ": " + esc(f.decision ? f.decision.slice(0, 140) : "a funding follow-up") + ' (' + esc(M.say(f.date)) + ')</p><p><a href="/plan/#plan-fin">Open your funding review</a></p></div>'; });
    m.changes.forEach(function (it) {
      h += '<div class="my-chg" data-key="' + esc(it.key) + '"><p class="my-chg__t"><a href="' + esc(it.href) + '">' + esc(it.title) + '</a> <span class="my-muted">' + esc(M.TYPE[it.type].one) + "</span></p><ul>" +
        it.changes.map(function (c) { return '<li><span class="my-tag">' + esc(c.label) + "</span> " + esc(c.text) + "</li>"; }).join("") +
        '</ul><p class="my-muted">Compared with your check of ' + esc(M.say(it.asOf)) + '. <button type="button" class="my-btn" data-my-reviewed="' + esc(it.key) + '">Mark reviewed</button></p></div>';
    });
    var tracking = m.items.filter(function (i) { return i.tracking; }).length;
    if (tracking) h += '<p class="my-muted">Tracking changes from this check (' + esc(M.say(TODAY)) + ") for " + (tracking === 1 ? "one newly saved item" : tracking + " newly saved items") + ".</p>";
    if (m.unchecked) h += '<p class="my-row--warn my-row">' + (m.unchecked === 1 ? "One saved item" : m.unchecked + " saved items") + " could not be checked just now, so changes to " + (m.unchecked === 1 ? "it" : "them") + " are not shown. " + retry() + "</p>";
    else if (!m.changes.length && !due.length && m.items.length && tracking < m.items.length) h += "<p>Nothing has changed in what you saved since you last marked it reviewed.</p>";
    else if (!m.items.length && !due.length) h += '<p class="my-muted">Nothing saved yet, so there is nothing to compare.</p>';
    box.innerHTML = h;
  }
  function renderSaved(m) {
    var box = $("[data-my-saved]"), h = "";
    if (locked()) { box.innerHTML = '<div class="my-row my-row--warn"><p class="my-row__t">Saved items in this browser could not be read here' + (my._state === "unsupported" ? " (they were saved by a newer version of this page)" : "") + '. Nothing has been changed.</p><p class="my-acts"><button type="button" class="my-btn" data-my-rescue-my>Download them as a file</button><button type="button" class="my-btn" data-my-fresh>Start again with an empty list</button></p></div>'; return; }
    if (!m.items.length) { box.innerHTML = '<p class="my-muted">Nothing saved yet. Press Save on a city, a solution, an organisation, the evidence on a vicious cycle, a funding programme, a listing or a Signals record.</p>'; return; }
    M.TYPES.forEach(function (t) {
      var rows = m.items.filter(function (i) { return i.type === t[0]; }); if (!rows.length) return;
      h += '<h3 class="my-h3">' + esc(t[2]) + '</h3><ul class="my-saved">' + rows.map(function (i) {
        var name = i.state === "ok" ? '<a href="' + esc(i.href) + '">' + esc(i.title) + "</a>" : i.state === "gone" ? esc(i.type === "search" ? searchName(i.id) : i.id) + ' <span class="my-muted">No longer on Common Shade under this name.</span>' : '<a href="' + esc(i.href) + '">' + esc(i.type === "search" ? searchName(i.id) : i.id) + '</a> <span class="my-muted">Could not be read just now.</span> ' + retry();
        var facts = "";
        if (i.facts) facts = '<span class="my-facts">' + esc(i.facts.status) + " · " + esc(i.facts.deadlineText) + " · " + esc(i.facts.money ? i.facts.money : i.facts.pay) + "</span>";
        if (i.type === "signal" && i.rec) facts = '<span class="my-facts">' + esc(i.rec.furthest_step_with_evidence || "") + (i.rec.next_scheduled_step ? " · next: " + esc(i.rec.next_scheduled_step) : "") + "</span>";
        return '<li data-key="' + esc(i.key) + '"><span class="my-saved__n">' + name + facts + '</span><button type="button" class="my-btn my-btn--quiet" data-my-remove="' + esc(i.key) + '">Remove<span class="visually-hidden"> ' + esc(i.title || i.id) + "</span></button></li>";
      }).join("") + "</ul>";
    });
    box.innerHTML = h;
  }
  function renderManage() {
    var c = my.preferences.compare !== false;
    $("[data-my-manage]").innerHTML = '<p class="my-acts"><button type="button" class="my-btn" data-my-reset>Reset change history</button><button type="button" class="my-btn" data-my-compare="' + (c ? "off" : "on") + '">' + (c ? "Turn comparisons off" : "Turn comparisons on") + "</button></p>" +
      '<fieldset class="my-fs"><legend>Remove from this browser</legend>' + REMOVE.map(function (r) { return '<label class="my-check"><input type="checkbox" value="' + r[0] + '"> ' + esc(r[1]) + "</label>"; }).join("") +
      '<p><button type="button" class="my-btn" data-my-wipe>Remove the ticked items</button></p></fieldset><p class="my-muted">Only what is ticked is removed. Nothing else in this browser is touched.</p>';
  }
  var REMOVE = [["cs-my-v1", "Saved cities, solutions, organisations, evidence and programmes, with their change history"], ["cs-opp-saved", "Saved listings"], ["cs-opp-searches", "Saved opportunity searches"],
    ["cs-signals-saved", "Saved Signals records"], ["cs-path", "Your chosen path"], ["bth-plan-v1", "Your plan"], ["cs-national-workbook", "Your national heat plan workbook"], ["cs-heat-assessment-v1", "Your heat investment assessments"]];

  // ---- the week ----
  function weekModel(m) {
    var items = [];
    m.followups.forEach(function (f) { if (f.group) items.push({ group: f.group, date: f.date, private: true, plain: "A funding follow-up from your plan", text: "Funding follow-up: " + (f.decision || "no decision written yet"), href: "https://commonshade.asia/plan/#plan-fin" }); });
    m.items.forEach(function (i) {
      if (i.state !== "ok") return;
      if (i.type === "opportunity" && i.rec.deadline && M.civil(i.rec.deadline.date)) { var g = M.group(i.rec.deadline.date, TODAY); if (g && g !== "overdue") items.push({ group: g, date: i.rec.deadline.date, text: "Deadline: " + i.title, plain: "Deadline: " + i.title, href: "https://commonshade.asia" + i.href }); }
      if (i.type === "signal" && M.civil(i.rec.review_due)) { var g2 = M.group(i.rec.review_due, TODAY); if (g2 && g2 !== "overdue") items.push({ group: g2, date: i.rec.review_due, text: "Common Shade's next check: " + i.title, plain: "Common Shade's next check: " + i.title, href: "https://commonshade.asia" + i.href }); }
    });
    items.sort(function (a, b) { return a.date < b.date ? -1 : a.date > b.date ? 1 : 0; });
    return { from: TODAY, to: M.plus(TODAY, 6), items: items, changes: m.changes.length, unchecked: m.unchecked };
  }
  function renderWeek() {
    if (!model) return;
    var w = weekModel(model), detail = $("[data-my-detail]").checked, out = $("[data-my-week-out]");
    var h = '<h3 class="my-h3">The week from ' + esc(M.say(w.from)) + " to " + esc(M.say(w.to)) + "</h3>";
    ["overdue", "today", "week"].forEach(function (g) {
      var rows = w.items.filter(function (i) { return i.group === g; }); if (!rows.length) return;
      h += '<p class="my-week__g">' + M.GROUP[g] + '</p><ul class="my-list">' + rows.map(function (i) { return "<li>" + esc(i.private && !detail ? i.plain : i.text) + ' <span class="my-muted">(' + esc(M.say(i.date)) + ")</span></li>"; }).join("") + "</ul>";
    });
    if (w.changes) h += "<p>" + (w.changes === 1 ? "One saved item has a change to look at." : "Saved items have changes to look at: " + w.changes + ".") + ' <a href="#changes">See the changes</a></p>';
    if (w.unchecked) h += '<p class="my-row my-row--warn">Some saved items could not be checked this time, so this note may miss something. ' + retry() + "</p>";
    if (!w.items.length && !w.changes) h += "<p>" + (w.unchecked ? "Nothing dated was found in what could be checked." : "Nothing dated falls in this week in what you saved.") + "</p>";
    out.innerHTML = h; out.setAttribute("data-text", M.weekText(w, detail));
  }
  function openWeek(focus) { show("[data-my-week]", true); renderWeek(); if (focus) { var h = $("#week-h"); h.setAttribute("tabindex", "-1"); h.focus(); } }

  // ---- run ----
  function render() {
    var saved = read();
    ["#work", "#changes", "#saved", "#week", "#manage", "#backup", "#transfer"].forEach(function (s) { show(s, true); });
    if (!canStore) { $("[data-my-work]").innerHTML = '<p class="my-row my-row--warn">This browser is not letting the page read what was saved (storage is blocked, for example in some private windows). Nothing is lost on Common Shade\'s side, since nothing is kept there. ' + retry() + "</p>"; show("[data-my-first]", true); return Promise.resolve(); }
    src = {}; loads = { projection: null, opps: null, signals: null };
    renderWork({ followups: (ps.due || []).map(function (d) { return { date: d.reviewOn, group: M.group(d.reviewOn, TODAY), decision: d.decision }; }) });
    $("[data-my-changes]").innerHTML = '<p class="my-muted">Checking what you saved…</p>';
    return need(saved).then(function () {
      model = build(saved);
      renderNext(model); renderWork(model); renderChanges(model); renderSaved(model); renderManage();
      if (!$("[data-my-week]").hidden || location.hash === "#week") openWeek(false);
      if (my._state === "repaired") status("Some saved references in this browser could not be read and were left out.");
    });
  }
  function status(t, undo) {
    var s = $("[data-my-status]"); s.innerHTML = esc(t) + (undo ? ' <button type="button" class="my-btn" data-my-undo>Undo</button>' : ""); lastUndo = undo || null;
  }
  var lastUndo = null;
  function removeKey(key) {
    var i = key.indexOf(":"), type = key.slice(0, i), id = key.slice(i + 1), name = title(type, id) || id;
    // the row goes at once, so nothing removed lingers while the lists are read again
    [].forEach.call(document.querySelectorAll("[data-my-saved] li[data-key]"), function (li) { if (li.getAttribute("data-key") === key) li.parentNode.removeChild(li); });
    if (M.OWN.indexOf(type) > -1) { var r = M.readStore(get(M.KEY)).store, at = -1; r.refs.forEach(function (x, n) { if (x.type === type && x.id === id) at = n; }); var base = r.reviewed[key]; M.remove(r, type, id); my = r; saveMy();
      status("Removed " + name + ".", function () { var s = M.readStore(get(M.KEY)).store; if (!M.has(s, type, id)) { s.refs.splice(Math.max(0, at), 0, { type: type, id: id }); if (base) s.reviewed[key] = base; my = s; saveMy(); } }); }
    else { var k = type === "opportunity" ? "cs-opp-saved" : type === "signal" ? "cs-signals-saved" : "cs-opp-searches", a = list(k), pos = a.indexOf(id); if (pos > -1) a.splice(pos, 1); setList(k, a);
      var mr = M.readStore(get(M.KEY)).store, b2 = mr.reviewed[key]; if (b2) { delete mr.reviewed[key]; my = mr; saveMy(); }
      status("Removed " + name + ".", function () { var b = list(k); if (b.indexOf(id) < 0) { b.splice(Math.max(0, pos), 0, id); setList(k, b); } if (b2) { var s2 = M.readStore(get(M.KEY)).store; s2.reviewed[key] = b2; my = s2; saveMy(); } }); }
    render();
  }

  root.addEventListener("click", function (e) {
    var t = e.target.closest("button"); if (!t) return;
    if (t.hasAttribute("data-my-retry")) { render(); return; }
    if (t.hasAttribute("data-my-remove")) { removeKey(t.getAttribute("data-my-remove")); return; }
    if (t.hasAttribute("data-my-undo")) { if (lastUndo) { lastUndo(); lastUndo = null; status("Put back."); render(); } return; }
    if (t.hasAttribute("data-my-reviewed")) {
      var key = t.getAttribute("data-my-reviewed"), it = model && model.changes.filter(function (x) { return x.key === key; })[0]; if (!it) return;
      var s = M.readStore(get(M.KEY)).store, cur = it.type === "search" ? {} : M.fields(it.type, it.rec, H, NOW) || {};
      if (it.notice) cur._notice = it.notice; if (it.check) cur._check = "check";
      s.reviewed[key] = { schema: M.SCHEMA, asOf: TODAY, fields: cur, entryIds: it.type === "search" ? it.rec.ids : entriesFor(it.type, it.id).map(function (x) { return x.id; }) };
      my = s; saveMy(); render().then(function () { status("Marked reviewed: " + it.title + "."); var c = $("#changes-h"); c.setAttribute("tabindex", "-1"); c.focus(); }); return;
    }
    if (t.hasAttribute("data-my-reset")) { var s2 = M.readStore(get(M.KEY)).store, old = s2.reviewed; s2.reviewed = {}; my = s2; saveMy(); render(); status("Change history reset. Changes are tracked again from today.", function () { var s3 = M.readStore(get(M.KEY)).store; s3.reviewed = old; my = s3; saveMy(); }); return; }
    if (t.hasAttribute("data-my-compare")) { var s4 = M.readStore(get(M.KEY)).store; s4.preferences.compare = t.getAttribute("data-my-compare") === "on"; my = s4; saveMy(); render(); status(s4.preferences.compare ? "Comparisons are on." : "Comparisons are off. Nothing new is tracked until you turn them on."); return; }
    if (t.hasAttribute("data-my-wipe")) {
      var keys = [].map.call(root.querySelectorAll(".my-fs input:checked"), function (x) { return x.value; }); if (!keys.length) { status("Nothing is ticked, so nothing was removed."); return; }
      var before = {}; keys.forEach(function (k) { before[k] = get(k); set(k, null); });
      render(); status("Removed " + keys.length + (keys.length === 1 ? " kind of saved item." : " kinds of saved item."), function () { Object.keys(before).forEach(function (k) { if (before[k] !== null && get(k) === null) set(k, before[k]); }); }); return;
    }
    if (t.hasAttribute("data-my-rescue-my")) { download("my-common-shade-saved-as-found.json", get(M.KEY) || ""); return; }
    if (t.hasAttribute("data-my-fresh")) { var old2 = get(M.KEY); my = M.empty(); my._state = "ok"; set(M.KEY, JSON.stringify(M.empty())); render(); status("Started again with an empty list.", function () { set(M.KEY, old2); }); return; }
    if (t.hasAttribute("data-my-rescue")) { download("my-common-shade-plan-as-saved.json", rawPlan || ""); return; }
    if (t.hasAttribute("data-my-week-go")) { openWeek(true); history.replaceState(null, "", "#week"); return; }
    if (t.hasAttribute("data-my-print")) { document.documentElement.classList.add("my-printing"); window.print(); setTimeout(function () { document.documentElement.classList.remove("my-printing"); }, 500); return; }
    if (t.hasAttribute("data-my-copy")) { var txt = $("[data-my-week-out]").getAttribute("data-text") || "", ws = $("[data-my-week-status]");
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function () { ws.textContent = "Copied."; }, function () { ws.textContent = "This browser did not allow copying. Select the note and copy it by hand."; });
      else ws.textContent = "This browser did not allow copying. Select the note and copy it by hand."; return; }
    if (t.hasAttribute("data-my-export")) { exportRefs(); return; }
    if (t.hasAttribute("data-my-add")) { mergeImport(); return; }
    if (t.hasAttribute("data-my-cancel")) { pending = null; show("[data-my-preview]", false); $("[data-my-transfer-status]").textContent = "Nothing was added."; return; }
  });
  root.addEventListener("change", function (e) { if (e.target.matches("[data-my-detail]")) renderWeek(); if (e.target.matches("[data-my-import]")) readImport(e.target); });

  // ---- transfer: references only ----
  function allRefs() {
    var s = read(), out = my.refs.slice();
    s.opp.forEach(function (id) { out.push({ type: "opportunity", id: id }); }); s.signals.forEach(function (id) { out.push({ type: "signal", id: id }); }); s.searches.forEach(function (q) { out.push({ type: "search", id: q }); });
    return out;
  }
  function download(name, text) { var a = document.createElement("a"), u = URL.createObjectURL(new Blob([text], { type: "application/json" })); a.href = u; a.download = name; document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(u); a.remove(); }, 0); }
  function exportRefs() { var env = M.envelope(allRefs(), TODAY); download("common-shade-saved-references-" + TODAY + ".json", JSON.stringify(env, null, 2) + "\n"); $("[data-my-transfer-status]").textContent = env.refs.length ? "Downloaded " + (env.refs.length === 1 ? "one reference." : env.refs.length + " references.") : "Downloaded an empty file: nothing is saved yet."; }
  var pending = null;
  function readImport(input) {
    var f = input.files && input.files[0], st = $("[data-my-transfer-status]"), pv = $("[data-my-preview]"); input.value = "";
    if (!f) return; if (f.size > 512000) { st.textContent = "This file is too large to be a saved-references file, so nothing was added."; return; }
    var r = new FileReader(); r.onerror = function () { st.textContent = "The file could not be read, so nothing was added."; };
    r.onload = function () {
      var p = M.parseImport(String(r.result), allRefs()); if (!p.ok) { pending = null; pv.hidden = true; st.textContent = p.why; return; }
      pending = p.add; st.textContent = "";
      pv.innerHTML = '<p><strong>' + (p.add.length ? (p.add.length === 1 ? "One new reference" : p.add.length + " new references") + " to add." : "Nothing new to add.") + "</strong>" + (p.dup ? " " + (p.dup === 1 ? "One is" : p.dup + " are") + " already saved." : "") + (p.bad ? " " + (p.bad === 1 ? "One entry was" : p.bad + " entries were") + " not recognised and will be left out." : "") + "</p>" +
        (p.add.length ? '<ul class="my-list">' + p.add.slice(0, 50).map(function (x) { return "<li>" + esc(M.TYPE[x.type].one) + ": " + esc(x.type === "search" ? searchName(x.id) : x.id) + "</li>"; }).join("") + "</ul>" + (p.add.length > 50 ? "<p>And " + (p.add.length - 50) + " more.</p>" : "") : "") +
        '<p class="my-acts">' + (p.add.length ? '<button type="button" class="my-btn my-btn--go" data-my-add>Add these</button>' : "") + '<button type="button" class="my-btn" data-my-cancel>' + (p.add.length ? "Cancel" : "Close") + "</button></p>";
      pv.hidden = false;
    };
    r.readAsText(f);
  }
  function mergeImport() {
    if (!pending) return; var s = M.readStore(get(M.KEY)).store, opp = list("cs-opp-saved"), sig = list("cs-signals-saved"), srch = list("cs-opp-searches"), n = 0, full = 0;
    pending.forEach(function (x) {
      if (M.OWN.indexOf(x.type) > -1) { if (M.add(s, x.type, x.id)) n++; }
      else if (x.type === "opportunity") { if (opp.indexOf(x.id) < 0) { opp.push(x.id); n++; } }
      else if (x.type === "signal") { if (sig.indexOf(x.id) < 0) { sig.push(x.id); n++; } }
      else if (x.type === "search") { if (srch.indexOf(x.id) < 0) { if (srch.length < 10) { srch.push(x.id); n++; } else full++; } }
    });
    my = s; saveMy(); setList("cs-opp-saved", opp); setList("cs-signals-saved", sig); setList("cs-opp-searches", srch);
    pending = null; show("[data-my-preview]", false);
    render().then(function () { $("[data-my-transfer-status]").textContent = "Added " + (n === 1 ? "one reference." : n + " references.") + (full ? " " + (full === 1 ? "One search was" : full + " searches were") + " not added: the opportunities page keeps ten saved searches at most." : ""); });
  }

  // the backup's two scripts load only as a reader nears that part, so the page stays light for everyone else
  (function () {
    var box = document.querySelector("[data-backup]"), begun = false; if (!box) return;
    function add(src, then) { var s = document.createElement("script"); s.src = src; if (then) s.onload = then; s.onerror = function () { begun = false; var t = box.querySelector("[data-backup-status]"); if (t) t.textContent = "The backup did not load. Check the connection, then reload this page."; }; document.head.appendChild(s); }
    function load() { if (begun) return; begun = true; add(box.getAttribute("data-core"), function () { add(box.getAttribute("data-ui")); }); }
    if (location.hash === "#backup" || !("IntersectionObserver" in window)) return load();
    var io = new IntersectionObserver(function (es) { if (es.some(function (e) { return e.isIntersecting; })) { io.disconnect(); load(); } }, { rootMargin: "800px 0px" });
    io.observe(box.parentNode);
  })();
  window.addEventListener("cs-restored", function () { render(); });   // a backup was put back (my/backup-ui.js)
  window.addEventListener("storage", function (e) { if (!e.key || /^(cs-my-v1|bth-plan-v1|cs-opp-saved|cs-opp-searches|cs-signals-saved|cs-path|cs-national-workbook|cs-heat-assessment-v1)$/.test(e.key)) render(); });
  // the week is read afresh each time it is asked for, so it never shows what was saved before another change in this tab
  window.addEventListener("hashchange", function () { if (location.hash === "#week") render().then(function () { openWeek(true); }); });
  window.addEventListener("afterprint", function () { document.documentElement.classList.remove("my-printing"); });
  render();
})();
