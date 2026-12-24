/* Common Shade: My Common Shade, the shared rules (window.CS_MY in the browser, module.exports in Node). Read by the page
   script (my/my.js), the save buttons (/save.js), the builder (tools/build-my.js) and the checks (tools/check-my.js,
   tools/check-my-ui.js), so the page, the projection and the tests never disagree.

   What it holds, all pure (no storage, no network, no clock of its own: every date comes in as an argument):
   - the kinds of thing a reader can keep, each with its public address, and a check of an id;
   - the store cs-my-v1 ({version, refs:[{type,id}], reviewed, preferences}), read leniently and never thrown away;
   - the fields each kind is compared on, a hash that ignores key order and spacing (so a layout edit is never a change),
     and the change labels;
   - civil dates in the reader's own calendar, and the seven-day groups (overdue, today, the next six days);
   - the order of the one primary action;
   - the weekly note as text, private by default;
   - the export envelope ("common-shade-saves", version 1: typed references only) and its validation on import. */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.CS_MY = factory();
}(typeof self !== "undefined" ? self : this, function () {
  "use strict";
  var KEY = "cs-my-v1", FORMAT = "common-shade-saves", VERSION = 1, SCHEMA = 1;
  // [type, singular, plural, where it lives] - the order is the order of the Saved section
  var TYPES = [
    ["city", "City", "Cities"], ["solution", "Solution", "Solutions"], ["cycle", "Evidence on a vicious cycle", "Evidence on vicious cycles"],
    ["org", "Organisation", "Organisations"], ["programme", "Funding programme", "Funding programmes"],
    ["opportunity", "Listing", "Opportunities and calls"], ["signal", "Signals record", "Signals records"], ["search", "Saved search", "Saved opportunity searches"]];
  var TYPE = {}; TYPES.forEach(function (t) { TYPE[t[0]] = { one: t[1], many: t[2] }; });
  // the kinds kept in cs-my-v1; listings, Signals records and searches stay in their own stores
  var OWN = ["city", "solution", "cycle", "org", "programme"];
  var ID = /^[a-z0-9][a-z0-9._-]{0,119}$/;
  var SEARCH = /^\?[A-Za-z0-9=&%._~+-]{0,400}$/;
  function validId(type, id) {
    if (!TYPE[type] || typeof id !== "string") return false;
    if (type === "search") return SEARCH.test(id);
    return ID.test(id);
  }
  function path(type, id) {
    if (!validId(type, id)) return "";
    switch (type) {
      case "city": return "/cities/" + id + "/";
      case "solution": return "/solutions/" + id + "/";
      case "cycle": return "/evidence-map/#ev-" + id;
      case "org": return "/heat-network/#org-" + id;
      case "programme": return "/heat-economy/money/#fund-" + id;
      case "opportunity": return "/opportunities/" + id + "/";
      case "signal": return "/signals/#" + id;
      case "search": return "/opportunities/" + id;
    }
    return "";
  }
  var ref = function (type, id) { return type + ":" + id; };

  // FNV-1a, 32 bits, as base 36: an opaque handle, never shown as a number
  function fnv(s) { var h = 0x811c9dc5; s = String(s); for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; } return h.toString(36); }
  // canonical text: keys sorted, runs of spaces collapsed, so the same record laid out differently hashes the same
  function canon(v) {
    if (v === null || v === undefined) return "";
    if (Array.isArray(v)) return "[" + v.map(canon).join(",") + "]";
    if (typeof v === "object") return "{" + Object.keys(v).sort().map(function (k) { return k + ":" + canon(v[k]); }).join(",") + "}";
    return String(v).replace(/\s+/g, " ").trim();
  }
  var hash = function (v) { return fnv(canon(v)); };

  // the store: read leniently; unknown or broken parts are dropped, never the whole store
  function empty() { return { version: VERSION, refs: [], reviewed: {}, preferences: { compare: true } }; }
  function readStore(text) {
    var s = empty(), j = null, broken = false;
    if (text === null || text === undefined || text === "") return { store: s, state: "none" };
    try { j = JSON.parse(text); } catch (e) { return { store: s, state: "malformed" }; }
    if (!j || typeof j !== "object" || Array.isArray(j)) return { store: s, state: "malformed" };
    if (typeof j.version === "number" && j.version > VERSION) return { store: s, state: "unsupported" };
    var seen = {};
    (Array.isArray(j.refs) ? j.refs : []).forEach(function (r) {
      if (r && OWN.indexOf(r.type) > -1 && validId(r.type, r.id) && !seen[ref(r.type, r.id)]) { seen[ref(r.type, r.id)] = 1; s.refs.push({ type: r.type, id: r.id }); }
      else broken = true;
    });
    if (j.reviewed && typeof j.reviewed === "object") Object.keys(j.reviewed).forEach(function (k) {
      var b = j.reviewed[k];
      if (b && b.schema === SCHEMA && civil(b.asOf) && b.fields && typeof b.fields === "object") s.reviewed[k] = { schema: SCHEMA, asOf: b.asOf, fields: b.fields, entryIds: Array.isArray(b.entryIds) ? b.entryIds.filter(function (x) { return typeof x === "string"; }) : [] };
    });
    if (j.preferences && j.preferences.compare === false) s.preferences.compare = false;
    return { store: s, state: broken ? "repaired" : "ok" };
  }
  function has(store, type, id) { return store.refs.some(function (r) { return r.type === type && r.id === id; }); }
  function add(store, type, id) { if (OWN.indexOf(type) < 0 || !validId(type, id) || has(store, type, id)) return false; store.refs.push({ type: type, id: id }); return true; }
  function remove(store, type, id) {
    var n = store.refs.length; store.refs = store.refs.filter(function (r) { return !(r.type === type && r.id === id); });
    delete store.reviewed[ref(type, id)]; return store.refs.length !== n;
  }

  // civil dates: YYYY-MM-DD in the reader's own calendar (local time), never UTC
  function civil(s) {
    if (typeof s !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
    var y = +s.slice(0, 4), m = +s.slice(5, 7), d = +s.slice(8, 10);
    if (m < 1 || m > 12 || d < 1) return false;
    var dim = [31, (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0 ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][m - 1];
    return d <= dim;
  }
  var pad = function (n) { return (n < 10 ? "0" : "") + n; };
  function today(now) { var d = new Date(now); return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()); }
  // whole days from a to b, both civil dates, counted on the calendar (no hours, no daylight saving)
  function days(a, b) { var f = function (s) { return Date.UTC(+s.slice(0, 4), +s.slice(5, 7) - 1, +s.slice(8, 10)); }; return Math.round((f(b) - f(a)) / 864e5); }
  function plus(s, n) { var d = new Date(Date.UTC(+s.slice(0, 4), +s.slice(5, 7) - 1, +s.slice(8, 10) + n)); return d.getUTCFullYear() + "-" + pad(d.getUTCMonth() + 1) + "-" + pad(d.getUTCDate()); }
  // the seven-day groups: "overdue" (before today), "today", "week" (the next six days), otherwise null
  function group(date, todayS) {
    if (!civil(date) || !civil(todayS)) return null;
    var n = days(todayS, date);
    return n < 0 ? "overdue" : n === 0 ? "today" : n <= 6 ? "week" : null;
  }
  var GROUP = { overdue: "Overdue", today: "Today", week: "In the next six days" };
  var MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  function say(s) { return civil(s) ? +s.slice(8, 10) + " " + MONTHS[+s.slice(5, 7) - 1] + " " + s.slice(0, 4) : ""; }

  // what each kind is compared on, from the public projection or the record's own file. Only data: never page markup.
  var FIELD = {
    name: "name", hap: "heat action plan status", evidence: "evidence", effect: "documented effect", cost: "cost", examples: "examples",
    sources: "sources", does: "what the organisation does", studies: "studies listed", limits: "limits noted", access: "how it can be reached",
    recipients: "who can receive it", instruments: "kind of support", remit: "what it funds", rounds: "rounds linked", deadline: "deadline",
    status: "application status", payment: "payment", eligibility: "who can apply", withdrawn: "withdrawal", step: "furthest step with evidence",
    next: "next scheduled step", results: "listings that match"
  };
  // the change label each field gives, by kind
  function labelFor(type, field) {
    if (field === "entry") return "New on Common Shade";
    if (type === "opportunity" || type === "programme") return "Terms changed";
    if (type === "search") return "New on Common Shade";
    return "Evidence updated";
  }
  function fields(type, rec, H, now) {
    if (!rec) return null;
    switch (type) {
      case "city": return { name: rec.name, hap: rec.hap || "" };
      case "solution": case "org": case "cycle": case "programme": return rec.f ? Object.assign({}, rec.f) : null;
      case "opportunity": {
        var t = H ? H.terms(rec) : null, l = H ? H.lifecycle(rec, now) : null;
        return { deadline: rec.deadline && rec.deadline.date || "", status: l ? l.status : "", payment: t ? (t.unpaid ? "unpaid" : t.amount) : "", eligibility: hash([rec.elig_text, rec.applicants, rec.lead_countries]), withdrawn: rec.withdrawn ? "yes" : "" };
      }
      case "signal": return { step: rec.furthest_step_with_evidence || "", next: rec.next_scheduled_step || "" };
    }
    return null;
  }
  // which fields differ between a baseline and now (only fields both sides know, so a new field is never a change)
  function diff(base, cur) {
    if (!base || !cur) return [];
    return Object.keys(cur).filter(function (k) { return Object.prototype.hasOwnProperty.call(base, k) && canon(base[k]) !== canon(cur[k]); }).sort();
  }

  // growth.json entries matched to a saved item by an exact typed link or page, never by words
  function entryTargets(e) {
    var out = [];
    if (!e || e.kind === "experience") return out;
    (e.links || []).forEach(function (l) { var m = /^loop:([a-z0-9-]+)$/.exec(l && l.to || ""); if (m) out.push(ref("cycle", m[1])); });
    (e.pages || []).forEach(function (p) {
      var u = String(p && p[0] || ""), m;
      if ((m = /^\/cities\/(?!land-water-and-heat\/)([a-z0-9-]+)\/(#[A-Za-z0-9_-]+)?$/.exec(u))) out.push(ref("city", m[1]));
      else if ((m = /^\/evidence-map\/#ev-([a-z0-9-]+)$/.exec(u))) out.push(ref("cycle", m[1]));
      else if ((m = /^\/solutions\/(?:#([a-z0-9][a-z0-9._-]*)|([a-z0-9][a-z0-9_]*)\/)$/.exec(u)) && !/^all$/.test(m[2] || "")) out.push(ref("solution", m[1] || m[2]));
      else if ((m = /^\/heat-network\/#org-([a-z0-9][a-z0-9._-]*)$/.exec(u))) out.push(ref("org", m[1]));
      else if ((m = /^\/heat-economy\/money\/#fund-([a-z0-9][a-z0-9._-]*)$/.exec(u))) out.push(ref("programme", m[1]));
      else if ((m = /^\/opportunities\/([a-z0-9][a-z0-9._-]*)\/$/.exec(u))) out.push(ref("opportunity", m[1]));
      else if ((m = /^\/signals\/#(sig-[a-z0-9._-]+)$/.exec(u))) out.push(ref("signal", m[1]));
    });
    return out.filter(function (x, i) { return out.indexOf(x) === i; });
  }

  // a listing's facts for a row: money only when the listing carries money (an unpaid contribution is never shown as money)
  function listingFacts(it, H, now) {
    var t = H.terms(it), l = H.lifecycle(it, now), d = it.deadline && it.deadline.date;
    return { title: it.title, org: it.org_name || "", status: l.label, deadline: d || "", deadlineText: d ? say(d) : "No published deadline", pay: t.unpaid ? t.short || "No payment" : t.label, money: t.unpaid ? null : (t.disclosed ? t.amount : null), unpaid: !!t.unpaid };
  }
  // deadline state of a listing on a civil date: "passed", "soon" (within seven days), or ""
  function deadlineState(it, todayS) {
    var d = it && it.deadline && it.deadline.date; if (!civil(d)) return "";
    var n = days(todayS, d); return n < 0 ? "passed" : n <= 7 ? "soon" : "";
  }

  // the one primary action, in the brief's order
  function primary(m) {
    var due = (m.followups || []).filter(function (f) { return f.group === "overdue" || f.group === "today"; })[0];
    if (due) return { kind: "followup", label: due.group === "overdue" ? "A funding follow-up is overdue" : "A funding follow-up is due today", href: "/plan/#plan-fin", go: "Open your funding review" };
    var near = (m.listings || []).filter(function (l) { return l.boundary; })[0];
    if (near) return { kind: "listing", label: near.boundary, href: near.href, go: "Open the listing" };
    if (m.plan && m.plan.state === "work") return m.plan.kind === "finance" ? { kind: "plan", label: "Your funding review is waiting", href: "/plan/#plan-fin", go: "Continue your funding review" } : { kind: "plan", label: "Your plan is waiting", href: "/plan/", go: "Continue your plan" };
    if (m.path) return { kind: "path", label: "You chose a path: " + m.path.label, href: m.path.href, go: "Continue the path" };
    if (m.review) return { kind: "review", label: "A saved item has a change to look at", href: "#changes", go: "See what changed" };
    if (m.recent) return { kind: "recent", label: "Most recently saved: " + m.recent.title, href: m.recent.href, go: "Open it" };
    return { kind: "first", label: "", href: "", go: "" };
  }

  // the weekly note as plain text. Private by default: a follow-up says only that one is due, unless the reader ticked
  // "Include my selected plan details" for this visit.
  function weekText(w, detail) {
    var L = ["My Common Shade: the week from " + say(w.from) + " to " + say(w.to), ""];
    ["overdue", "today", "week"].forEach(function (g) {
      var rows = w.items.filter(function (i) { return i.group === g; });
      if (!rows.length) return;
      L.push(GROUP[g]);
      rows.forEach(function (i) { L.push("- " + (i.private && !detail ? i.plain : i.text) + (i.date ? " (" + say(i.date) + ")" : "") + (i.href && !(i.private && !detail) ? " " + i.href : "")); });
      L.push("");
    });
    if (w.changes) L.push(w.changes === 1 ? "One saved item has a change to look at." : "Saved items have changes to look at: " + w.changes + ".", "");
    if (w.unchecked) L.push("Some saved items could not be checked this time, so this note may miss something.", "");
    if (!w.items.length && !w.changes) L.push(w.unchecked ? "Nothing dated was found in what could be checked." : "Nothing dated falls in this week in what you saved.", "");
    L.push("Prepared in this browser from what you saved on Common Shade. Nothing was sent anywhere.");
    return L.join("\n");
  }

  // export and import: typed references only. No plan, no baselines, no preferences, no follow-up words.
  function envelope(refs, todayS) {
    var seen = {}, out = [];
    refs.forEach(function (r) { if (r && validId(r.type, r.id) && !seen[ref(r.type, r.id)]) { seen[ref(r.type, r.id)] = 1; out.push({ type: r.type, id: r.id }); } });
    return { format: FORMAT, version: VERSION, exported: civil(todayS) ? todayS : undefined, refs: out };
  }
  function parseImport(text, current) {
    var j; try { j = JSON.parse(text); } catch (e) { return { ok: false, why: "This file is not a saved-references file (it is not JSON)." }; }
    if (!j || j.format !== FORMAT) return { ok: false, why: "This file is not a Common Shade saved-references file." };
    if (j.version !== VERSION) return { ok: false, why: "This file comes from a newer version of My Common Shade, so nothing was added." };
    if (!Array.isArray(j.refs)) return { ok: false, why: "This file has no list of references." };
    var have = {}; (current || []).forEach(function (r) { have[ref(r.type, r.id)] = 1; });
    var add = [], dup = 0, bad = 0, seen = {};
    j.refs.slice(0, 2000).forEach(function (r) {
      if (!r || !validId(r.type, r.id)) { bad++; return; }
      var k = ref(r.type, r.id); if (seen[k]) return; seen[k] = 1;
      if (have[k]) dup++; else add.push({ type: r.type, id: r.id });
    });
    return { ok: true, add: add, dup: dup, bad: bad };
  }

  return { KEY: KEY, FORMAT: FORMAT, VERSION: VERSION, SCHEMA: SCHEMA, TYPES: TYPES, TYPE: TYPE, OWN: OWN, FIELD: FIELD, GROUP: GROUP,
    validId: validId, path: path, ref: ref, fnv: fnv, canon: canon, hash: hash, empty: empty, readStore: readStore, has: has, add: add, remove: remove,
    civil: civil, today: today, days: days, plus: plus, group: group, say: say, fields: fields, diff: diff, labelFor: labelFor,
    entryTargets: entryTargets, listingFacts: listingFacts, deadlineState: deadlineState, primary: primary, weekText: weekText,
    envelope: envelope, parseImport: parseImport };
}));
