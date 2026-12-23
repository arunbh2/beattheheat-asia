/* What is changing for you? (/what-is-changing/): the engine, shared by the page script (guide.js), the builder
   (tools/build-what-is-changing.js) and the check. It is given the rules (tools/what-is-changing-rules.js) and the
   answers, and returns everything a reader sees. The page, the printed sheet and the copied text all come from one
   view(), so an answer that is corrected or removed goes from all of them at once. Nothing is stored, sent or scored,
   and what a person writes in their own words is shown back and never read for meaning. */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.CS_WIC = factory();
}(typeof self !== "undefined" ? self : this, function () {
  "use strict";
  var NOTES = ["own", "before", "helps", "better", "protect", "other"], MAX = 600;
  var VERDICTS = ["fits", "partly", "no", "unsure", "other"];
  function fresh(mode) {
    return { mode: mode || "explore", concerns: [], closest: "", ans: {}, verdicts: {}, page: 0, all: false, notes: {}, sealed: false, myq: "", costs: [], place: "", picks: [], checks: [], who: "", review: "", hide: {}, show: {} };
  }
  function copy(s) { return JSON.parse(JSON.stringify(s)); }
  var has = function (a, x) { return a.indexOf(x) >= 0; };
  function concern(R, id) { return R.CONCERNS.filter(function (c) { return c.id === id; })[0]; }
  function option(R, q, o) { return R.Q[q] && R.Q[q].o.filter(function (x) { return x[0] === o; })[0]; }
  function text(v) { return String(v == null ? "" : v).replace(/[\u0000-\u0009\u000b-\u001f]/g, " ").slice(0, MAX); }

  // ---- changes. Each returns a new state; an unknown id changes nothing ----
  function toggle(R, s, id) {
    if (!concern(R, id)) return s;
    s = copy(s); var i = s.concerns.indexOf(id);
    if (i >= 0) s.concerns.splice(i, 1); else s.concerns.push(id);
    if (!has(s.concerns, s.closest)) s.closest = s.concerns[0] || "";
    return tidy(R, s);
  }
  function closest(R, s, id) { if (!has(s.concerns, id)) return s; s = copy(s); s.closest = id; s.page = 0; return s; }
  function answer(R, s, q, o) {
    var d = R.Q[q], opt = option(R, q, o); if (!d || !opt) return s;
    s = copy(s); var had = s.ans[q] || [], on = has(had, o);
    if (on) had = had.filter(function (x) { return x !== o; });
    else if (!d.multi || opt[3] === "x" || o === "dk") had = [o];
    else had = had.filter(function (x) { var p = option(R, q, x); return x !== "dk" && p && p[3] !== "x"; }).concat(o);
    if (had.length) s.ans[q] = had; else delete s.ans[q];
    return tidy(R, s);
  }
  // an answer to a question that is no longer asked goes with it, and so does a view on an explanation that no longer applies
  function tidy(R, s) {
    var live = asked(R, s); Object.keys(s.ans).forEach(function (q) { if (!R.Q[q].any && !has(live, q)) delete s.ans[q]; });
    var ids = matched(R, s).map(function (l) { return l.id; });
    Object.keys(s.verdicts).forEach(function (id) { if (!has(ids, id)) delete s.verdicts[id]; });
    s.page = 0; s.all = false; return prune(R, s);
  }
  function prune(R, s) {
    var v = view(R, s), ok = v.options.concat(v.more).map(function (o) { return o.id; }), ck = v.links.map(function (l) { return l.id; });
    s.picks = s.picks.filter(function (id) { return has(ok, id); }); s.checks = s.checks.filter(function (id) { return has(ck, id); });
    return s;
  }
  function verdict(R, s, id, v) {
    if (!has(VERDICTS, v) || !matched(R, s).some(function (l) { return l.id === id; })) return s;
    s = copy(s); s.verdicts[id] = v; if (v === "no" || v === "other") s.page = 0; return prune(R, s);
  }
  function restore(R, s) { s = copy(s); Object.keys(s.verdicts).forEach(function (k) { if (s.verdicts[k] === "no" || s.verdicts[k] === "other") delete s.verdicts[k]; }); s.page = 0; return s; }
  function pick(R, s, id) {
    s = copy(s); var i = s.picks.indexOf(id); if (i >= 0) { s.picks.splice(i, 1); return s; }
    if (s.picks.length < 3) s.picks.push(id); return prune(R, s);
  }
  function check(R, s, id) { s = copy(s); var i = s.checks.indexOf(id); if (i >= 0) s.checks.splice(i, 1); else s.checks.push(id); return prune(R, s); }
  function note(s, k, v) { s = copy(s); if (has(NOTES, k)) { if (text(v).trim()) s.notes[k] = text(v); else delete s.notes[k]; } else if (k === "myq" || k === "who" || k === "review") s[k] = text(v); return s; }
  // changing who holds the screen hides what was written until the person chooses to show it
  function mode(s, m) { s = copy(s); if (m !== s.mode && (Object.keys(s.notes).length + s.costs.length || (s.myq + s.who + s.review).trim())) s.sealed = true; s.mode = m; return s; }
  function unseal(s, keep) { s = copy(s); s.sealed = false; if (!keep) { s.notes = {}; s.costs = []; s.myq = s.who = s.review = ""; } return s; }
  function line(s, id, on) { s = copy(s); delete s.hide[id]; delete s.show[id]; if (on) s.show[id] = true; else s.hide[id] = true; return s; }

  // ---- costs and time. A blank stays blank; nothing is added up, converted or read as a loss to heat ----
  var COST = { more: "Costs more", less: "Brings in less", time: "Takes more time", loan: "Borrowed" };
  function num(v) { if (v === "" || v == null) return null; var n = Number(String(v).replace(/,/g, "")); return isFinite(n) && n >= 0 ? n : NaN; }
  function cost(s, c) {
    var lo = num(c.low), hi = num(c.high), what = text(c.what).trim().slice(0, 80), unit = text(c.unit).trim().slice(0, 30), per = text(c.per).trim().slice(0, 30);
    if (!COST[c.kind] || !what) return { s: s, error: "what" };
    if (lo !== lo || hi !== hi || (lo !== null && hi !== null && lo > hi)) return { s: s, error: "number" };
    if ((lo !== null || hi !== null) && !unit) return { s: s, error: "unit" };
    s = copy(s); s.costs.push({ kind: c.kind, what: what, unit: unit, per: per, low: lo, high: hi }); return { s: s, error: "" };
  }
  function uncost(s, i) { s = copy(s); s.costs.splice(i, 1); return s; }
  function costText(c) {
    var n = c.low === null && c.high === null ? "amount not known" : c.low === null ? "up to " + c.high : c.high === null || c.high === c.low ? "about " + c.low : c.low + " to " + c.high;
    return COST[c.kind] + ": " + c.what + ", " + n + (c.low === null && c.high === null ? "" : " " + c.unit) + (c.per ? " " + c.per : "") + ".";
  }

  // ---- reading the rules ----
  function asked(R, s) { var o = []; s.concerns.forEach(function (c) { concern(R, c).qs.forEach(function (q) { if (!has(o, q)) o.push(q); }); }); return o; }
  function holds(s, t) { if (t.indexOf("c:") === 0) return has(s.concerns, t.slice(2)); var p = t.split("="); return has(s.ans[p[0]] || [], p[1]); }
  // every explanation the answers point to, before anything is set aside. The closest concern comes first
  function matched(R, s) {
    var hot = has(s.ans.when || [], "hot"), cool = has(s.ans.when || [], "cool");
    var near = s.closest ? concern(R, s.closest).qs.map(function (q) { return q + "="; }).concat("c:" + s.closest) : [];
    return R.LINKS.filter(function (l) {
      var w = l.when, t = function (x) { return holds(s, x); };
      if (l.heat && cool && !hot) return false;
      return (w.all || []).every(t) && (!w.any || w.any.some(t)) && !(w.none || []).some(t);
    }).map(function (l, i) {
      var on = (l.when.all || []).concat(l.when.any || []).filter(function (t) { return holds(s, t); });
      return { l: l, i: i, on: on, close: on.some(function (t) { return near.some(function (n) { return t.indexOf(n) === 0; }); }) ? 1 : 0, n: on.filter(function (t) { return t.indexOf("c:"); }).length };
    }).sort(function (a, b) { return b.close - a.close || b.n - a.n || a.i - b.i; }).map(function (x) {
      return { id: x.l.id, l: x.l, on: x.on };
    });
  }
  function set(v) { return v === "no" || v === "other"; }

  function view(R, s) {
    var out = { mode: s.mode, urgent: has(s.concerns, "unwell") }, all = matched(R, s);
    var noHeat = all.some(function (x) { return x.l.heat && set(s.verdicts[x.id]); });
    var live = all.filter(function (x) { return !set(s.verdicts[x.id]) && !(noHeat && x.l.heat); });
    // two explanations about heat never stand together with nothing beside them
    if (live[1] && live[0].l.heat && live[1].l.heat) { for (var k = 2; k < live.length; k++) if (!live[k].l.heat) { live.splice(1, 0, live.splice(k, 1)[0]); break; } }
    out.aside = all.length - live.length;
    out.links = live.map(function (x) {
      var l = x.l, hotcool = l.clash && holds(s, l.clash) && (!l.heat || has(s.ans.when || [], "hot"));
      return { id: l.id, heat: !!l.heat, might: l.might, alt: l.alt, fit: l.fit, ev: l.ev || [], gap: !!l.gap, disputed: !!hotcool, verdict: s.verdicts[l.id] || "",
        check: hotcool ? [l.clashAsk, "You"] : l.check, then: l.then || "", why: x.on.filter(function (t) { return t.indexOf("c:"); }).map(function (t) { var p = t.split("="); return option(R, p[0], p[1])[2]; }).filter(Boolean) };
    });
    out.pages = Math.ceil(out.links.length / 2); out.page = Math.min(s.page, Math.max(0, out.pages - 1));
    out.now = out.links.slice(out.page * 2, out.page * 2 + 2);
    out.apart = R.APART.filter(function (a) { return a.all.every(function (t) { return holds(s, t); }); }).map(function (a) { return a.text; });

    // ---- what the person said, line by line ----
    var told = [], add = function (id, t, kind, priv) { told.push({ id: id, text: t, kind: kind, priv: !!priv, on: priv ? !!s.show[id] : !s.hide[id] }); };
    var ans = function (q) { (s.ans[q] || []).forEach(function (o) { var p = option(R, q, o); if (o === "dk") add(q + "=dk", "Not known: " + lower(R.Q[q].q), "unknown"); else if (p[2]) add(q + "=" + o, p[2], "reported"); }); };
    var order = s.concerns.slice().sort(function (a, b) { return (b === s.closest) - (a === s.closest); }), done = [];
    order.forEach(function (c) { if (c !== "else" || !s.notes.own || s.sealed) add("c:" + c, concern(R, c).told, c === "unsure" ? "unknown" : "reported"); concern(R, c).qs.forEach(function (q) { if (!has(done, q)) { done.push(q); ans(q); } }); });
    if (!s.sealed && s.notes.own) told.unshift({ id: "own", text: s.notes.own, kind: "words", priv: false, on: !s.hide.own });
    ["pattern", "when", "took", "carries", "limits"].forEach(function (q) { if (!has(done, q)) ans(q); });
    if (!s.sealed) {
      [["before", "Before"], ["helps", "What helps already"], ["better", "A better day"], ["protect", "What matters to protect"], ["other", "Someone else sees it differently"]].forEach(function (n) { if (s.notes[n[0]]) add(n[0], n[1] + ": " + s.notes[n[0]], "words", true); });
      s.costs.forEach(function (c, i) { add("cost" + i, costText(c), "reported", true); });
    }
    out.told = told; out.costs = s.sealed ? [] : s.costs.map(costText);
    out.overlap = !s.sealed && s.costs.some(function (c) { return c.kind === "less"; }) && s.costs.some(function (c) { return c.kind === "time"; });

    // ---- things to try or raise ----
    var limits = (s.ans.limits || []).slice(); Object.keys(R.IMPLIES).forEach(function (t) { if (holds(s, t) && !has(limits, R.IMPLIES[t])) limits.push(R.IMPLIES[t]); });
    var liveIds = out.links.filter(function (l) { return !l.disputed; }).map(function (l) { return l.id; }), allIds = all.map(function (x) { return x.id; });
    var dry = has(s.concerns, "water") || has(s.concerns, "well"), fit = [], no = [];
    R.OPTIONS.forEach(function (o, i) {
      if ((o.not || []).some(function (t) { return holds(s, t); })) return;
      var by = o.links.filter(function (l) { return has(liveIds, l); }), was = o.links.some(function (l) { return has(allIds, l); });
      var here = o.c.some(function (c) { return has(s.concerns, c); }) && (!o.on || o.on.some(function (t) { return holds(s, t); }));
      if (!by.length && !(here && !was)) return;
      var miss = o.needs.filter(function (n) { return has(limits, n); });
      var x = { id: o.id, kind: o.k, text: o.text, who: o.who, burden: o.burden, sol: o.sol || "", href: o.href || null, water: dry && has(o.needs, "water"), rank: by.length ? Math.min.apply(null, by.map(function (l) { return liveIds.indexOf(l); })) : 90, i: i };
      if (miss.length) { x.miss = miss.map(function (n) { return R.NEEDS[n]; }); no.push(x); } else fit.push(x);
    });
    fit.sort(function (a, b) { return a.rank - b.rank || a.i - b.i; });
    // three at a time, of different kinds where there are: a change at home never stands alone when others could act
    var top = []; ["try", "other", "together"].forEach(function (kd) { var f = fit.filter(function (o) { return o.kind === kd && !has(top, o); })[0]; if (f) top.push(f); });
    fit.forEach(function (o) { if (top.length < 3 && !has(top, o)) top.push(o); });
    top.sort(function (a, b) { return fit.indexOf(a) - fit.indexOf(b); });
    out.options = top; out.more = fit.filter(function (o) { return !has(top, o); }); out.omitted = no;
    out.picked = s.picks.map(function (id) { return fit.filter(function (o) { return o.id === id; })[0]; }).filter(Boolean);

    // ---- one question to take away: their own words first ----
    var first = out.links.filter(function (l) { return has(s.checks, l.id); })[0] || out.links.filter(function (l) { return l.verdict === "fits"; })[0] || out.links.filter(function (l) { return l.verdict === "partly"; })[0] || out.links[0];
    out.suggested = first ? first.check[0] : s.closest ? concern(R, s.closest).ask : "";
    var own = s.sealed ? "" : (s.myq || "").trim(); out.askId = first && !own ? first.id : ""; out.askWho = first && !own ? first.check[1] : "";
    out.question = own || out.suggested; out.mine = !!own;
    out.paper = paper(s, out); return out;
  }
  function lower(t) { return t.charAt(0).toLowerCase() + t.slice(1); }

  // ---- the sheet: what the person said yes to, and nothing else ----
  function paper(s, v) {
    var p = [], sec = function (h, l) { if (l.length) p.push({ h: h, lines: l }); };
    sec("What I want to understand", v.question ? [v.question] : []);
    sec("What I noticed", v.told.filter(function (t) { return t.on; }).map(function (t) { return t.text; }));
    var kept = v.links.filter(function (l) { return l.verdict === "fits" || l.verdict === "partly" || l.verdict === "unsure"; });
    sec("What might connect them", kept.map(function (l) { return (l.disputed ? "Not agreed yet: " : l.verdict === "fits" ? "Possible: " : l.verdict === "partly" ? "Possible, in part: " : "Not sure: ") + (l.disputed ? l.check[0] : l.might); }));
    var c = v.links.filter(function (l) { return has(s.checks, l.id) && l.check[0] !== v.question; });
    sec("What would help us check", (v.askWho ? ["Who could answer the question above: " + lower(v.askWho) + "."] : []).concat(c.map(function (l) { return l.check[0] + " Who could answer: " + lower(l.check[1]) + "."; })));
    var k = { try: "I can try", other: "For someone else to act on", together: "We could raise this together" };
    sec("What could happen next", v.picked.map(function (o) { return k[o.kind] + ": " + o.text + " Who: " + lower(o.who) + "."; }));
    var w = []; if (!s.sealed && (s.who || "").trim()) w.push("Who will ask: " + s.who.trim()); if (!s.sealed && (s.review || "").trim()) w.push("When to look again: " + s.review.trim());
    sec("Who and when", w); return p;
  }
  var END = "These are possibilities to check, not findings. They may be unrelated.";
  function plain(v) { return ["What I want to understand", ""].concat(v.paper.map(function (x, i) { return (i ? x.h + "\n" : "") + x.lines.map(function (l) { return (i ? "- " : "") + l; }).join("\n") + "\n"; })).concat(END).join("\n"); }

  // ---- the optional link to the land and water guide. Only for a water, well, crop or animal question the person still
  // holds, and only as a plain address: no answer travels with it. places: [{ id, name, route }] or null when absent ----
  var LAND = { well: ["rain-well", "near-well"], crops: ["dry-crops", "heat-crops"], animals: ["well-animals", "feed-milk"], water: ["water-study"] };
  function handoff(R, s, places) {
    var v = view(R, s), ids = v.links.map(function (l) { return l.id; });
    var on = s.concerns.filter(function (c) { return LAND[c] && (c === "water" || LAND[c].some(function (l) { return has(ids, l); })); });
    if (!on.length || !places) return null;
    var c = has(on, s.closest) ? s.closest : on[0], service = c === "water" && has(s.ans["water-for"] || [], "service"), p = places.filter(function (x) { return x.id === s.place; })[0];
    if (c === "water" && !service) return { route: "local" };
    if (!s.place || !p || p.route === "none") return { route: p || s.place ? "local" : "choose", concern: c };
    if (service) return { route: p.route === "landscape" ? "landscape" : "field", href: "/cities/land-water-and-heat/?city=" + p.id + "#water-service", name: p.name, concern: c };
    if (p.route === "field") return { route: "field", name: p.name, concern: c };
    return { route: "landscape", name: p.name, concern: c, href: c === "crops" ? "/cities/land-water-and-heat/?city=" + p.id + "#farm-dry-spell" : "/cities/land-water-and-heat/#place-" + p.id };
  }
  function started(s) { return !!(s.concerns.length || Object.keys(s.ans).length || Object.keys(s.notes).length || s.costs.length || (s.myq + s.who + s.review).trim()); }
  return { fresh: fresh, toggle: toggle, closest: closest, answer: answer, verdict: verdict, restore: restore, pick: pick, check: check, note: note, mode: mode, unseal: unseal, line: line, cost: cost, uncost: uncost, costText: costText, asked: asked, matched: matched, view: view, plain: plain, handoff: handoff, started: started, END: END, NOTES: NOTES, copy: copy };
}));
