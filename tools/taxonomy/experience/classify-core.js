// Classify your project (Phase 6.0, Prompt 05). Runs in Node and the browser (global CS_TXCLASSIFY). Code only.
//
// Rules (tested in tools/taxonomy/test.js, section 19):
//  - A suggestion comes only from words in the reader's own text that spell a concept's label or one of its reviewed
//    aliases, in order. Each carries the exact phrase and its place in the text. No synonym, no guess, no model.
//  - Nothing about people, income, place, beneficiaries or effect is inferred. For people, circumstances, vulnerability
//    and place (SENSITIVE), only a phrase that names the concept itself counts, and the reader confirms it.
//  - A suggestion is a proposal: accepted, edited or removed by the reader. Nothing is applied without a choice.
//  - What the project intends and what has been measured are two lists; a suggestion goes to intended only.
//  - Imports are checked for shape and size, unknown fields are dropped, ids must be in the vocabulary, and every
//    string is plain text (the page escapes it when it shows it).
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.CS_TXCLASSIFY = factory();
}(typeof self !== "undefined" ? self : this, function () {
  "use strict";
  var SCHEMA = "common-shade-heat-profile", VERSION = 1, MAX_BYTES = 100000, MAX_TEXT = 4000, MAX_NOTE = 600;
  var FIELDS = [
    { id: "hazard", facet: "T01", label: "Heat hazard" },
    { id: "setting", facet: "T03", label: "Where people are exposed" },
    { id: "population", facet: "T04", label: "People the project is for" },
    { id: "drivers", facet: "T05", label: "What makes heat harder to bear for them" },
    { id: "mechanisms", facet: "T08", label: "How the protection works" },
    { id: "intervention", facet: "T09", label: "Kind of action" },
    { id: "roles", facet: "T11", label: "Who decides, pays, acts and maintains" },
    { id: "finance", facet: "T12", label: "How it is to be paid for" },
    { id: "outcomes", facet: "T14", label: "Intended outcomes" },
    { id: "evidence", facet: "T13", label: "Evidence the project will need" },
    { id: "maturity", facet: "T15", label: "How far along it is" },
    { id: "context", facet: "T16", label: "Place and conditions" }
  ];
  var SENSITIVE = { T04: 1, T05: 1, T16: 1 };
  var byFacet = {}; FIELDS.forEach(function (f) { byFacet[f.facet] = f; });

  // tokens with their place in the original text, so the exact phrase can be shown
  function tokens(text) {
    var out = [], re = /[\p{L}\p{M}\p{N}]+/gu, m;
    while ((m = re.exec(String(text || "")))) out.push({ w: norm(m[0]), at: m.index, end: m.index + m[0].length });
    return out;
  }
  function norm(w) {
    w = w.toLowerCase();
    if (w.length > 4 && /ies$/.test(w)) return w.slice(0, -3) + "y";
    if (w.length > 4 && /(ches|shes|sses|xes)$/.test(w)) return w.slice(0, -2);
    if (w.length > 3 && /s$/.test(w) && !/ss$/.test(w)) return w.slice(0, -1);
    return w;
  }
  // Words that join a sentence and name nothing: never a reason to offer a possible term.
  var GLUE = {}; "about after also among before being between both could during each from have into many more most other over same some such than that their them then there these they this those through under until very were what when where which while will with within without would your".split(" ").forEach(function (w) { GLUE[w] = 1; });
  var SMALL = { a: 1, an: 1, the: 1, of: 1, and: 1, or: 1, to: 1, "in": 1, "for": 1, on: 1, at: 1, by: 1, with: 1 };

  // concepts: [{id, l, d, a: [aliases], status}] (approved only, in a release-equivalent view)
  function phrases(concepts) {
    var list = [];
    concepts.forEach(function (c) {
      if (!byFacet[c.d]) return;
      [c.l].concat(c.a || []).forEach(function (p, i) {
        var t = tokens(p).map(function (x) { return x.w; });
        var content = t.filter(function (w) { return !SMALL[w]; });
        if (!content.length || (content.length === 1 && content[0].length < 4)) return;
        list.push({ id: c.id, d: c.d, label: c.l, phrase: p, from: i ? "alias" : "label", w: t });
      });
    });
    return list.sort(function (a, b) { return b.w.length - a.w.length || (a.id < b.id ? -1 : 1); });
  }

  function suggest(text, P) {
    var T = tokens(text), used = {}, out = [], seen = {};
    P.forEach(function (p) {
      for (var i = 0; i + p.w.length <= T.length; i++) {
        var ok = true;
        for (var j = 0; j < p.w.length; j++) if (T[i + j].w !== p.w[j] || used[i + j]) { ok = false; break; }
        if (!ok) continue;
        var key = p.id;
        for (var k = 0; k < p.w.length; k++) used[i + k] = 1;
        if (seen[key]) continue;
        seen[key] = 1;
        var f = byFacet[p.d], at = T[i].at, end = T[i + p.w.length - 1].end;
        out.push({ concept: p.id, label: p.label, field: f.id, facet: p.d, phrase: String(text).slice(at, end), at: at, end: end,
          why: "Your words \u201c" + String(text).slice(at, end) + "\u201d spell this term's " + (p.from === "alias" ? "reviewed alias \u201c" + p.phrase + "\u201d" : "name") + ".",
          sensitive: !!SENSITIVE[p.d], needs: SENSITIVE[p.d] ? "Confirm only if the project is meant for or about this, as you wrote it." : null });
      }
    });
    return out.sort(function (a, b) { return a.at - b.at; });
  }

  // "Possible terms": a single word of the reader's text that is also a word of a term's name or reviewed alias
  // ("shaded" and "shade"). Kept apart from the exact suggestions above, grouped by the reader's word, never for people,
  // circumstances or place (SENSITIVE), at most `cap` per word, and never accepted without a choice.
  var near = function (a, b) {
    if (a === b) return true;
    if (a.length < 5 || b.length < 5) return false;
    var s = a.length < b.length ? a : b, l = s === a ? b : a;
    return l.indexOf(s) === 0 && l.length - s.length <= 3;
  };
  function partial(text, P, exact, cap) {
    cap = cap || 8;
    var skip = {}; (exact || []).forEach(function (s) { skip[s.concept] = 1; });
    var T = tokens(text), out = [], seenWord = {};
    T.forEach(function (t) {
      if (SMALL[t.w] || GLUE[t.w] || t.w.length < 4 || seenWord[t.w]) return;
      seenWord[t.w] = 1;
      var hits = [], ids = {};
      P.forEach(function (p) {
        if (SENSITIVE[p.d] || skip[p.id] || ids[p.id]) return;
        if (p.w.some(function (w) { return !SMALL[w] && near(t.w, w); })) { ids[p.id] = 1; hits.push({ concept: p.id, label: p.label, field: byFacet[p.d].id, facet: p.d, via: p.phrase }); }
      });
      if (!hits.length) return;
      hits.sort(function (a, b) { return a.label.localeCompare(b.label); });
      out.push({ word: String(text).slice(t.at, t.end), at: t.at, terms: hits.slice(0, cap), more: Math.max(0, hits.length - cap),
        why: "Your word \u201c" + String(text).slice(t.at, t.end) + "\u201d is also a word in these terms' names. A shared word is not a match: choose one only if it is what you mean." });
    });
    return out;
  }

  function blank() {
    var fields = {}; FIELDS.forEach(function (f) { fields[f.id] = []; });
    return { schema: SCHEMA, version: VERSION, title: "", text: "", fields: fields, measured: [], notes: "" };
  }
  // origin: "chosen" (picked from a list), "suggested" (accepted from the text), "edited" (accepted, then changed)
  function add(profile, field, concept, origin, phrase) {
    if (!profile.fields[field]) throw new Error("unknown field " + field);
    if (profile.fields[field].some(function (x) { return x.concept === concept; })) return profile;
    var row = { concept: concept, origin: origin || "chosen" };
    if (phrase) row.phrase = String(phrase).slice(0, 200);
    profile.fields[field].push(row);
    return profile;
  }
  function remove(profile, field, concept) {
    profile.fields[field] = (profile.fields[field] || []).filter(function (x) { return x.concept !== concept; });
    return profile;
  }

  var str = function (v, n) { return typeof v === "string" ? v.slice(0, n) : ""; };
  // returns { ok, profile, errors } ; known: { id: true } for the vocabulary in view
  function validate(input, known) {
    var errors = [], raw = input;
    if (typeof input === "string") {
      if (input.length > MAX_BYTES) return { ok: false, errors: ["The file is larger than " + MAX_BYTES / 1000 + " KB."] };
      try { raw = JSON.parse(input); } catch (e) { return { ok: false, errors: ["The file is not valid JSON."] }; }
    }
    if (!raw || typeof raw !== "object" || Array.isArray(raw)) return { ok: false, errors: ["The file does not hold a profile."] };
    if (raw.schema !== SCHEMA) errors.push("The file is not a Common Shade heat profile.");
    if (raw.version !== VERSION) errors.push("This page reads version " + VERSION + " profiles; the file says " + String(raw.version).slice(0, 10) + ".");
    if (errors.length) return { ok: false, errors: errors };
    var p = blank(); p.title = str(raw.title, 200); p.text = str(raw.text, MAX_TEXT); p.notes = str(raw.notes, MAX_NOTE);
    var dropped = 0;
    FIELDS.forEach(function (f) {
      var rows = raw.fields && Array.isArray(raw.fields[f.id]) ? raw.fields[f.id].slice(0, 50) : [];
      rows.forEach(function (r) {
        if (!r || typeof r.concept !== "string" || !/^CS-C-\d{6}$/.test(r.concept) || !known[r.concept]) { dropped++; return; }
        add(p, f.id, r.concept, ["chosen", "suggested", "edited"].indexOf(r.origin) >= 0 ? r.origin : "chosen", str(r.phrase, 200));
      });
    });
    (Array.isArray(raw.measured) ? raw.measured.slice(0, 50) : []).forEach(function (m) {
      if (!m || typeof m.concept !== "string" || !known[m.concept]) { dropped++; return; }
      var src = str(m.source, 300);
      if (!src) { dropped++; return; }    // a measured outcome needs the source that measured it
      p.measured.push({ concept: m.concept, source: src });
    });
    return { ok: true, profile: p, errors: [], dropped: dropped };
  }

  function json(profile) { return JSON.stringify(profile, null, 1) + "\n"; }
  var cell = function (v) { v = String(v == null ? "" : v); if (/^[=+\-@\t\r]/.test(v)) v = "'" + v; return /[",\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; };
  function csv(profile, labels) {
    var rows = [["field", "concept_id", "concept", "origin", "your_words"]];
    FIELDS.forEach(function (f) { profile.fields[f.id].forEach(function (r) { rows.push([f.label, r.concept, labels[r.concept] || "", r.origin, r.phrase || ""]); }); });
    profile.measured.forEach(function (m) { rows.push(["Measured outcome", m.concept, labels[m.concept] || "", "measured", m.source]); });
    return rows.map(function (r) { return r.map(cell).join(","); }).join("\n") + "\n";
  }
  function filename(profile, ext) {
    var t = (profile.title || "heat-profile").toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40) || "heat-profile";
    return t + "-v" + VERSION + "." + ext;
  }

  // "What might we be overlooking?": the kit's ten questions, each asked when the fields that would answer it are empty
  var OVERLOOK = [
    { q: "Which local heat risk was identified, by what measure and during what hours are people there?", fields: ["hazard", "setting"] },
    { q: "Is reducing that risk an explicit aim, with a baseline or a fair comparison?", fields: ["outcomes"] },
    { q: "Through what mechanism could the action reduce exposure, susceptibility or residual loss?", fields: ["mechanisms"] },
    { q: "What result has been studied, and how closely does the study match this project?", fields: ["evidence"] },
    { q: "Who benefits, who controls access, and who could be left out or moved on?", fields: ["population", "roles"] },
    { q: "What cost, time, safety or affordability constraint could stop people using it?", fields: [] },
    { q: "What extra demand falls on water, energy, land and waste systems?", fields: [] },
    { q: "Could the protection move heat, cost, risk or unpaid work onto someone else?", fields: [] },
    { q: "Who pays for running, repairs and replacement after the first grant?", fields: ["roles", "finance"] },
    { q: "What outcome, count of people, timing and responsible institution would let someone check the result?", fields: ["outcomes", "roles"] }
  ];
  function overlooked(profile) {
    return OVERLOOK.map(function (o) {
      var empty = o.fields.filter(function (f) { return !profile.fields[f].length; });
      var why = !o.fields.length ? "No field on this page answers this; it is asked of every project."
        : empty.length ? "Nothing is recorded yet under: " + empty.map(function (f) { return FIELDS.filter(function (x) { return x.id === f; })[0].label.toLowerCase(); }).join(" and ") + "."
        : null;
      return { q: o.q, why: why, open: !!why };
    });
  }

  return { FIELDS: FIELDS, SENSITIVE: SENSITIVE, SCHEMA: SCHEMA, VERSION: VERSION, MAX_BYTES: MAX_BYTES, tokens: tokens, phrases: phrases, suggest: suggest, partial: partial, blank: blank, add: add, remove: remove, validate: validate, json: json, csv: csv, filename: filename, overlooked: overlooked, OVERLOOK: OVERLOOK };
}));
