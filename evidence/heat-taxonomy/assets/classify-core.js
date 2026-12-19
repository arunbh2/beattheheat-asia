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

  // ---- What the reader's own sentence says about a term (D-0049 with the Prompt 06 corrections, revising D-0046) ----
  // A phrase is read inside its clause: split at . ; : ! ? and new lines, at but, however, although, though, whereas,
  // while, so, because, since and therefore ("but also" after "not only" does not split). Status, in order:
  //   absent        explicitly excluded: a negation shortly before the phrase in its clause (no, not, without, never,
  //                 nor, neither, none, except, excluding, instead of, rather than, lack, won't, don't...), or one in
  //                 the verb group straight after it ("are not included", "aren't", "were not", "will not be built").
  //   discontinued  in place once and then removed: removed, demolished, dismantled, taken down, discontinued, stopped,
  //                 "no longer".
  //   unclear       the scope is uncertain: a negation far from the phrase, a hedge (may, might, could, unless, if,
  //                 whether), "not required", "not needed", "not necessarily", "not sure", or a statement of a lack ("has no",
  //                 "lacks") that may describe a condition rather than the project. Asked about, with the clause.
  //   proposed      intended: planned, proposed, will, would, intends, aims, considering, design, future, to be,
  //                 and "not yet" (intended and not in place: never read as excluded).
  //   delivered     actual: provided, built, installed, completed, delivered, operational, running, existing, in place.
  //   stated        none of these: the text names it, and says nothing of whether it exists.
  // "not only" is never a denial. Nothing about identity, circumstances, income or place is inferred from any of this.
  var NEG = {}; "no not without never nor neither none except excluding exclude instead rather lack lacking lacks doesn don didn isn aren wasn weren won cannot haven hasn hadn shan wouldn shouldn couldn".split(" ").forEach(function (w) { NEG[w] = 1; });
  var REMOVED = {}; "removed remove removing demolished demolish dismantled dismantle felled withdrawn discontinued stopped closed scrapped abandoned".split(" ").forEach(function (w) { REMOVED[w] = 1; });
  var HEDGE = {}; "may might could unless if whether perhaps possibly".split(" ").forEach(function (w) { HEDGE[w] = 1; });
  var PROPOSED = {}; "plan planned planning propose proposed will would intend intended intends aim aims considering consider design designing future".split(" ").forEach(function (w) { PROPOSED[w] = 1; });
  var DELIVERED = {}; "provided provide built installed completed complete delivered operational running existing exist in-place".split(" ").forEach(function (w) { DELIVERED[w] = 1; });
  // the verb group that can follow a noun before its negation: "shade structures [are | were | will be | have yet been] not ..."
  var AUX = {}; "am is are was were be been being will would shall should can could may might must do does did have has had t also still yet currently now so far ever".split(" ").forEach(function (w) { AUX[w] = 1; });
  // a negated word that leaves the scope open rather than excluding: not required, not needed, not necessarily
  var SOFT = {}; "required require needed need necessary necessarily mandatory compulsory essential always all sure certain clear decided confirmed known".split(" ").forEach(function (w) { SOFT[w] = 1; });
  var POSTNEG = {}; "not never cannot doesn don didn isn aren wasn weren won haven hasn hadn wouldn shouldn couldn".split(" ").forEach(function (w) { POSTNEG[w] = 1; });
  var NEAR = 6;
  var BREAK = /[.;:!?\n]|\b(?:but|however|although|though|whereas|while|so|because|since|therefore)\b/gi;
  function clauseOf(text, at, end) {
    text = String(text || ""); var start = 0, stop = text.length, m; BREAK.lastIndex = 0;
    while ((m = BREAK.exec(text))) {
      // "not only X but also Y" is one clause
      if (/^but$/i.test(m[0]) && /^\s+also\b/i.test(text.slice(m.index + 3))) continue;
      if (/^so$/i.test(m[0]) && /\bso\s+far\b/i.test(text.slice(m.index, m.index + 7))) continue;
      if (m.index + m[0].length <= at) start = m.index + m[0].length; else if (m.index >= end) { stop = m.index; break; }
    }
    return { start: start, end: stop, text: text.slice(start, stop).trim() };
  }
  // is the negation at position i of words a real negation, and of what kind?
  function negKind(words, i) {
    var w = words[i], nx = words[i + 1], nx2 = words[i + 2];
    if (!NEG[w]) return null;
    if (w === "not" && nx === "only") return null;
    if (w === "rather" && nx !== "than") return null;
    if (w === "instead" && nx !== "of") return null;
    if (w === "no" && nx === "longer") return "discontinued";
    // "not yet", "haven't yet", "isn't yet": intended and not in place
    if (words.slice(i + 1, i + 6).indexOf("yet") >= 0) return "yet";
    // won't / don't etc arrive as two tokens: "won" "t"
    var k = i + 1; while (k < words.length && (words[k] === "t" || words[k] === "be" || words[k] === "been" || words[k] === "being")) k++;
    if (SOFT[words[k]] || SOFT[nx]) return "soft";
    // "has no", "have no", "lacks": a stated lack may be a condition, not something the project leaves out
    if ((w === "no" && /^(has|have|had|with)$/.test(words[i - 1] || "")) || w === "lack" || w === "lacks" || w === "lacking") return "lack";
    return "neg";
  }
  function scopeOf(text, at, end) {
    var c = clauseOf(text, at, end), before = tokens(String(text).slice(c.start, at)).map(function (x) { return x.w; }), after = tokens(String(text).slice(end, c.end)).map(function (x) { return x.w; });
    var all = before.concat(after), neg = -1, nk = null, i;
    for (i = 0; i < before.length; i++) { var k1 = negKind(before, i); if (k1) { neg = i; nk = k1; } }
    // a negation in the verb group straight after the phrase ("are not included", "aren't", "were not")
    var post = null;
    for (i = 0; i < after.length && i < 6; i++) {
      // after the noun only a verb negation counts (not, never, n't); "has no electricity" negates electricity, not the noun
      // and only as a verb: after an auxiliary ("are not"), as a contraction ("aren't") or before a participle ("not installed");
      // "cool roofs, not shade structures" negates what follows, not the noun before it
      var verbal = i > 0 || after[i + 1] === "t" || after[i + 1] === "yet" || after[i + 1] === "longer" || /ed$/.test(after[i + 1] || "");
      var k2 = verbal && (POSTNEG[after[i]] || (after[i] === "no" && after[i + 1] === "longer")) ? negKind(after, i) : null; if (k2) { post = { cue: after[i], kind: k2 }; break; }
      if (!AUX[after[i]]) break;
    }
    var removedAt = -1; after.forEach(function (w, j) { if (removedAt < 0 && REMOVED[w]) removedAt = j; });
    var removed = removedAt >= 0 || (after.indexOf("taken") >= 0 && after.indexOf("down") > after.indexOf("taken"));
    var finding = post ? post : (neg >= 0 ? { cue: before[neg], kind: nk, far: before.length - neg > NEAR } : null);
    if (finding) {
      if (finding.kind === "discontinued") return { status: "discontinued", cue: "no longer", clause: c.text };
      if (finding.kind === "yet" || (finding.kind === "neg" && !post && after.indexOf("yet") >= 0)) return { status: "proposed", cue: "not yet", clause: c.text };
      if (finding.kind === "soft" || finding.kind === "lack" || finding.far) return { status: "unclear", cue: finding.cue, clause: c.text };
      return { status: "absent", cue: finding.cue, clause: c.text };
    }
    if (removed) return { status: "discontinued", cue: removedAt >= 0 ? after[removedAt] : "taken down", clause: c.text };
    var h = all.filter(function (w) { return HEDGE[w]; })[0]; if (h) return { status: "unclear", cue: h, clause: c.text };
    var p = all.filter(function (w) { return PROPOSED[w]; })[0] || (before.join(" ").match(/\bto be\b/) || after.join(" ").match(/\bto be\b/) ? "to be" : null); if (p) return { status: "proposed", cue: p, clause: c.text };
    var d = all.filter(function (w) { return DELIVERED[w]; })[0] || (after.join(" ").match(/\bin place\b/) ? "in place" : null); if (d) return { status: "delivered", cue: d, clause: c.text };
    return { status: "stated", cue: null, clause: c.text };
  }
  var STATUS_SAY = { stated: "Your words name it; they do not say whether it exists yet.", proposed: "Your words describe it as intended: planned, proposed or not yet in place.", delivered: "Your words describe it as actually in place or delivered.",
    absent: "Your words say it is explicitly not part of the project, so it is not suggested.", discontinued: "Your words say it was in place and has been removed or stopped, so it is not suggested.",
    unclear: "It is not clear from your words whether it is part of the project, so it is not suggested." };
  var STATUS_NAME = { stated: "Named only", proposed: "Intended", delivered: "Actual", absent: "Explicitly excluded", discontinued: "Discontinued", unclear: "Unclear" };
  var HELD = { absent: 1, discontinued: 1, unclear: 1 };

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
        var sc = scopeOf(text, at, end);
        out.push({ concept: p.id, label: p.label, field: f.id, facet: p.d, phrase: String(text).slice(at, end), at: at, end: end, status: sc.status, cue: sc.cue, clause: sc.clause, statusSay: STATUS_SAY[sc.status],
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
      if (SMALL[t.w] || GLUE[t.w] || NEG[t.w] || PROPOSED[t.w] || DELIVERED[t.w] || REMOVED[t.w] || HEDGE[t.w] || t.w.length < 4 || seenWord[t.w]) return;
      var sc = scopeOf(text, t.at, t.end); if (HELD[sc.status]) return;
      seenWord[t.w] = 1;
      var hits = [], ids = {};
      P.forEach(function (p) {
        if (SENSITIVE[p.d] || skip[p.id] || ids[p.id]) return;
        if (p.w.some(function (w) { return !SMALL[w] && near(t.w, w); })) { ids[p.id] = 1; hits.push({ concept: p.id, label: p.label, field: byFacet[p.d].id, facet: p.d, via: p.phrase }); }
      });
      if (!hits.length) return;
      hits.sort(function (a, b) { return a.label.localeCompare(b.label); });
      out.push({ word: String(text).slice(t.at, t.end), at: t.at, status: sc.status, cue: sc.cue, statusSay: STATUS_SAY[sc.status], terms: hits.slice(0, cap), more: Math.max(0, hits.length - cap),
        why: "Your word \u201c" + String(text).slice(t.at, t.end) + "\u201d is also a word in these terms' names. A shared word is not a match: choose one only if it is what you mean." });
    });
    return out;
  }

  // The language the suggestions read: English only in this edition. Text in another script is not read at all, which
  // is a limit of the tool, never a "no match". Devanagari serves Hindi and Marathi (and others) alike, so the script is
  // named, never a guessed language. Mixed text: the English words are still read, the rest is named as not read.
  var SCRIPTS = [["Devanagari script (used for Hindi, Marathi and other languages)", /[\u0900-\u097F]/g], ["Tamil script", /[\u0B80-\u0BFF]/g],
    ["Bengali script", /[\u0980-\u09FF]/g], ["Sinhala script", /[\u0D80-\u0DFF]/g], ["Thai script", /[\u0E00-\u0E7F]/g],
    ["Arabic script (used for Urdu and other languages)", /[\u0600-\u06FF]/g], ["another script", /[\u0A00-\u0B7F\u0C00-\u0D7F\u1000-\u109F\u1780-\u17FF\u0E80-\u0EFF]/g]];
  function languageOf(text) {
    var t = String(text || ""), latin = (t.match(/[A-Za-z]/g) || []).length, found = [], other = 0;
    SCRIPTS.forEach(function (s) { var n = (t.match(s[1]) || []).length; if (n) { found.push(s[0]); other += n; } });
    return { read: "English", unread: found, english: latin > 0, mixed: latin > 0 && other > 0, onlyUnread: other > 0 && latin === 0 };
  }

  // Title and description read separately. positive: suggestions the reader may accept; clarify: terms the words name
  // but say are absent or leave unclear (no accept button: a reader who means it chooses it field by field).
  function analyse(title, text, P) {
    var res = { positive: [], clarify: [], possible: [], language: languageOf(String(title || "") + " " + String(text || "")) }, seen = {};
    [["title", title], ["description", text]].forEach(function (pair) {
      var where = pair[0], src = String(pair[1] || ""); if (!src.trim()) return;
      var all = suggest(src, P);
      all.forEach(function (s) {
        s.where = where;
        var key = s.concept;
        if (HELD[s.status]) { res.clarify.push(s); seen[key] = seen[key] || "clarify"; }
        else if (!seen[key] || seen[key] === "clarify") { res.positive.push(s); seen[key] = "positive"; }
        else if (s.status !== "stated") {
          // the same term named twice: keep the mention that says more (planned or in place) over one that only names it
          var k = -1; res.positive.forEach(function (x, j) { if (x.concept === key && x.status === "stated") k = j; });
          if (k >= 0) res.positive[k] = s;
        }
      });
      partial(src, P, all).forEach(function (g) { g.where = where; res.possible.push(g); });
    });
    // a term the words both name and deny is shown as a clarification, never as a plain suggestion
    var denied = {}; res.clarify.forEach(function (c) { denied[c.concept] = 1; });
    res.positive = res.positive.filter(function (s) { if (!denied[s.concept]) return true; s.mixed = true; res.clarify.push(s); return false; });
    return res;
  }
  // Choices already in the profile that the reader's words now contradict, or no longer mention. Nothing is removed.
  function contradictions(profile, P) {
    var a = analyse(profile.title, profile.text, P), out = [], text = (profile.title || "") + "\n" + (profile.text || "");
    FIELDS.forEach(function (f) {
      profile.fields[f.id].forEach(function (r) {
        var c = a.clarify.filter(function (x) { return x.concept === r.concept; })[0];
        if (c) out.push({ field: f.id, concept: r.concept, origin: r.origin, kind: c.status, clause: c.clause, where: c.where, why: c.status === "absent" ? "You chose this, and your words now say it is not part of the project." : c.status === "discontinued" ? "You chose this, and your words now say it was removed or stopped." : "You chose this, and your words now leave it unclear." });
        else if ((r.origin === "suggested" || r.origin === "edited") && r.phrase && text.toLowerCase().indexOf(String(r.phrase).toLowerCase()) < 0)
          out.push({ field: f.id, concept: r.concept, origin: r.origin, kind: "gone", phrase: r.phrase, why: "It was suggested from your words \u201c" + r.phrase + "\u201d, which are no longer in the text." });
      });
    });
    return out;
  }

  function blank() {
    var fields = {}; FIELDS.forEach(function (f) { fields[f.id] = []; });
    return { schema: SCHEMA, version: VERSION, title: "", text: "", fields: fields, measured: [], notes: "" };
  }
  // origin: "chosen" (picked from a list), "suggested" (accepted from the text), "edited" (accepted, then changed)
  var STATUSES = ["stated", "proposed", "delivered"];
  function add(profile, field, concept, origin, phrase, status) {
    if (!profile.fields[field]) throw new Error("unknown field " + field);
    if (profile.fields[field].some(function (x) { return x.concept === concept; })) return profile;
    var row = { concept: concept, origin: origin || "chosen" };
    if (phrase) row.phrase = String(phrase).slice(0, 200);
    if (STATUSES.indexOf(status) >= 0) row.status = status;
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
        add(p, f.id, r.concept, ["chosen", "suggested", "edited"].indexOf(r.origin) >= 0 ? r.origin : "chosen", str(r.phrase, 200), r.status);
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
    var rows = [["field", "concept_id", "concept", "origin", "your_words", "status_in_your_words"]];
    FIELDS.forEach(function (f) { profile.fields[f.id].forEach(function (r) { rows.push([f.label, r.concept, labels[r.concept] || "", r.origin, r.phrase || "", r.status ? STATUS_NAME[r.status] : "not stated"]); }); });
    profile.measured.forEach(function (m) { rows.push(["Measured outcome", m.concept, labels[m.concept] || "", "measured", m.source, "measured"]); });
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

  return { FIELDS: FIELDS, SENSITIVE: SENSITIVE, SCHEMA: SCHEMA, VERSION: VERSION, MAX_BYTES: MAX_BYTES, tokens: tokens, phrases: phrases, suggest: suggest, partial: partial, languageOf: languageOf, scopeOf: scopeOf, analyse: analyse, contradictions: contradictions, STATUS_SAY: STATUS_SAY, STATUS_NAME: STATUS_NAME, HELD: HELD, blank: blank, add: add, remove: remove, validate: validate, json: json, csv: csv, filename: filename, overlooked: overlooked, OVERLOOK: OVERLOOK };
}));
