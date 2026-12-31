/* Common Shade: a backup of everything a reader saved in this browser, and how it is put back (window.CS_BACKUP in the browser,
   module.exports in Node). Used by /my/, by the recovery page at the earlier address (tools/saved-work-page.js) and by the
   checks. Pure: it reads and writes only through the get and set it is given, only the keys named below, and sends nothing.

   A backup holds each store as this browser kept it. Putting one back never overwrites by itself: a list is added to, a store
   that is not here yet is restored, and a store that differs is left as it is unless the reader ticks it. */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.CS_BACKUP = factory();
}(typeof self !== "undefined" ? self : this, function () {
  "use strict";
  var FORMAT = "common-shade-backup", VERSION = 1, MAX = 4e6;
  // [key, what a reader calls it, how it is put back]: list = add what is missing, refs = the same for cs-my-v1, one = whole
  // Left out on purpose: weather and news kept for speed, closed notices, paused pictures, visit dates, anything kept for one tab only.
  var KEYS = [
    ["bth-plan-v1", "Your plan", "one"], ["cs-national-workbook", "National heat plan workbook", "one"], ["cs-heat-assessment-v1", "Heat investment assessments", "one"],
    ["cs-field-check-v1", "Field visit sheets", "one"], ["cs-c2c-v1", "Heat Finance Lab project", "one"], ["cs-csr-plan", "Company giving plan", "one"],
    ["cs-land-water-v1", "Land, water and heat brief", "one"], ["cs-hx-tools-v1", "Heat economy worksheets", "one"], ["cs-hxins-concept", "Insurance concept brief", "one"],
    ["bth-together-v1", "Who has to say yes, your answers", "one"], ["bth-heatweek-v1", "A week in the heat, your choices", "one"], ["bth-guide-v1", "Map guide choices", "one"],
    ["cs-my-v1", "Saved places, solutions, organisations, evidence and programmes", "refs"],
    ["cs-opp-saved", "Saved listings", "list"], ["cs-opp-searches", "Saved opportunity searches", "list", 10], ["cs-signals-saved", "Saved Signals records", "list"],
    ["cs-lk-compare", "Local practices you were comparing", "one"], ["cs-lk-fit", "Local practice fit questions", "one"],
    ["fh-shortlist", "Factory heat shortlist", "one"], ["ch-shortlist", "Construction heat shortlist", "one"], ["mh-shortlist", "Market heat shortlist", "one"], ["kh-shortlist", "Brick kiln heat shortlist", "one"], ["ct-picked", "Cotton and heat choices", "one"],
    ["cs-path", "The path you chose", "one"], ["cs-path-seen", "Pages read on your path", "one"], ["cs-my-city", "Your city", "one"]];
  var BY = {}; KEYS.forEach(function (k) { BY[k[0]] = { key: k[0], name: k[1], how: k[2], max: k[3] || 0 }; });
  function parse(t) { try { return { ok: true, v: JSON.parse(t) }; } catch (e) { return { ok: false }; } }
  var plain = /^[A-Za-z0-9 _.,'()\/-]{1,120}$/;               // a few stores hold a bare word, such as the chosen path
  // what a store may hold: JSON or a bare word, never page code, never a key that could reach into the page's own objects
  function safe(t) { return typeof t === "string" && t.length > 0 && t.length <= 2e6 && (parse(t).ok || plain.test(t)) && !/<\s*[a-z!\/?]/i.test(t) && !/(\\u003c|javascript:|"(__proto__|constructor|prototype)"\s*:)/i.test(t); }
  function empty(t) { if (!t) return true; var p = parse(t); if (!p.ok) return false; var v = p.v; return v === null || v === "" || (Array.isArray(v) && !v.length) || (typeof v === "object" && !Array.isArray(v) && !Object.keys(v).length); }
  function canon(v) { return Array.isArray(v) ? "[" + v.map(canon).join() + "]" : v && typeof v === "object" ? "{" + Object.keys(v).sort().map(function (k) { return JSON.stringify(k) + ":" + canon(v[k]); }).join() + "}" : JSON.stringify(v); }
  function same(a, b) { if (a === b) return true; var x = parse(a), y = parse(b); return x.ok && y.ok && canon(x.v) === canon(y.v); }

  // what this browser holds, by name
  function found(get) { return KEYS.map(function (k) { return { key: k[0], name: k[1], text: get(k[0]) }; }).filter(function (x) { return typeof x.text === "string" && !empty(x.text); }); }
  function make(get, day, from) { return { format: FORMAT, version: VERSION, made: day, from: from, note: "Everything Common Shade kept in one browser, for that reader only. It can hold what they wrote. Open it at My Common Shade to put it back.", items: found(get).map(function (x) { return { key: x.key, text: x.text }; }) }; }

  function merge(k, here, there) {
    var a = parse(here || "[]"), b = parse(there);
    if (k.how === "list") {
      if (!a.ok || !Array.isArray(a.v) || !b.ok || !Array.isArray(b.v)) return null;
      var out = a.v.slice(), left = 0; b.v.forEach(function (x) { if (typeof x !== "string" || out.indexOf(x) > -1) return; if (k.max && out.length >= k.max) left++; else out.push(x); });
      return { text: JSON.stringify(out), added: out.length - a.v.length, left: left };
    }
    a = here ? parse(here) : { ok: true, v: { version: 1, refs: [], reviewed: {} } };
    if (!a.ok || !b.ok || !a.v || !b.v || !Array.isArray(a.v.refs) || !Array.isArray(b.v.refs) || a.v.version > 1 || b.v.version > 1) return null;
    var s = JSON.parse(JSON.stringify(a.v)), seen = {}, n = 0; s.reviewed = s.reviewed || {}; s.refs.forEach(function (r) { seen[r.type + ":" + r.id] = 1; });
    b.v.refs.forEach(function (r) { if (!r || typeof r.type !== "string" || typeof r.id !== "string") return; var id = r.type + ":" + r.id; if (seen[id]) return; seen[id] = 1; s.refs.push({ type: r.type, id: r.id }); n++; if (b.v.reviewed && b.v.reviewed[id]) s.reviewed[id] = b.v.reviewed[id]; });
    if (!here && b.v.preferences) s.preferences = b.v.preferences;
    return { text: JSON.stringify(s), added: n, left: 0 };
  }

  // reads a file and says what putting it back would do; nothing is written here
  // state: new (not here yet), add (a list with something missing), same, differs (kept as it is unless ticked), refused
  function read(text, get) {
    var no = function (why) { return { ok: false, why: why }; };
    if (typeof text !== "string" || text.length > MAX) return no("This file is too large to be a Common Shade backup, so nothing was changed.");
    var p = parse(text), j = p.v;
    if (!p.ok || !j || typeof j !== "object" || Array.isArray(j)) return no("This file could not be read as a Common Shade backup, so nothing was changed.");
    if (j.format === "common-shade-saves") return no("This is a file of saved references. Open it under Move saved references, below.");
    if (j.format !== FORMAT || !Array.isArray(j.items)) return no("This is not a Common Shade backup, so nothing was changed. A plan or project file opens on its own page.");
    if (typeof j.version !== "number" || j.version > VERSION) return no("This backup was made by a newer version of Common Shade, so nothing was changed.");
    var seen = {}, rows = [], unknown = 0;
    j.items.slice(0, 200).forEach(function (it) {
      var k = it && typeof it.key === "string" && Object.prototype.hasOwnProperty.call(BY, it.key) ? BY[it.key] : null;
      if (!k || seen[k.key]) { unknown++; return; } seen[k.key] = 1;
      var row = { key: k.key, name: k.name, how: k.how }, here = get(k.key);
      if (!safe(it.text)) { row.state = "refused"; rows.push(row); return; }
      if (k.how === "one") { row.state = empty(here) ? "new" : same(here, it.text) ? "same" : "differs"; row.text = it.text; }
      else { var m = merge(k, empty(here) ? "" : here, it.text); if (!m) row.state = "refused"; else { row.state = m.added ? (empty(here) ? "new" : "add") : "same"; row.text = m.text; row.added = m.added; row.left = m.left; } }
      if (row.state !== "refused" && here !== null && here !== undefined) row.was = here;
      rows.push(row);
    });
    return { ok: true, made: typeof j.made === "string" && /^\d{4}-\d{2}-\d{2}$/.test(j.made) ? j.made : "", rows: rows, unknown: unknown };
  }
  // writes what was agreed; replace holds the keys of differing stores the reader ticked. Stops and puts everything back if one write fails
  function apply(plan, set, replace) {
    var done = [], undo = function () { done.forEach(function (r) { set(r.key, r.was === undefined ? null : r.was); }); };
    for (var i = 0; i < plan.rows.length; i++) {
      var r = plan.rows[i];
      if (r.state === "new" || r.state === "add" || (r.state === "differs" && replace.indexOf(r.key) > -1)) { if (!set(r.key, r.text)) { undo(); return { ok: false, done: [] }; } done.push(r); }
    }
    return { ok: true, done: done, undo: undo };
  }
  return { FORMAT: FORMAT, VERSION: VERSION, KEYS: KEYS, found: found, make: make, read: read, apply: apply, safe: safe };
}));
