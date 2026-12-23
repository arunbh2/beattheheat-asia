/* Heat taxonomy search core (Phase 6.0, Prompt 04). UMD, no dependencies, no network: the same file runs in the tests,
   the build and (from Prompt 05) the Explorer page, so a query never leaves the reader's browser.
   - norm(): NFKC, lower case, punctuation and symbols to spaces, whitespace collapsed. Letters, numbers and combining
     marks are kept, so a Devanagari or Thai word keeps its vowel signs (scripts are preserved, never transliterated).
   - Matching order: concept id, then preferred label, then alias, then a controlled synonym, then a partial label
     match, then part of an alias, then a word the concept's own include note names (Prompt 04A), then definition
     words (shown apart as uncertain). Broader concepts are added only when asked (explore:
     "broader"), each labelled as broader exploration, never as a match.
   - A term with more than one recorded sense is never resolved silently: alone it asks to clarify; inside a longer
     question its senses are kept as selectable choices and none is placed in the results.
   - A question asking what a term means looks the term up; an unknown term is an explicit gap. A word in a script
     the vocabulary has no reviewed term in is an explicit gap. A question asking for a guarantee of an absolute
     outcome is not answered with records.
   - Filters: AND across dimensions, OR within one; exclusions are explicit and counted. "Needs no electricity" needs
     affirmative evidence in the record; a record that says nothing is unknown, shown apart, never treated as yes.
   - An empty result is never widened silently: it returns a reset and named, explicit related searches. */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.CS_TAXSEARCH = factory();
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";
  var SEP; try { SEP = new RegExp("[^\\p{L}\\p{N}\\p{M}]+", "gu"); } catch (e) { SEP = /[^0-9a-z\u00c0-\uffff]+/g; }
  var ID = /\bcs-c-[0-9]{6}\b/gi;
  var STOP = {};
  ("a an and are as at be by can could do does for from had has have how i if in into is it its may might of on or " +
   "than that the their them then there these they this those to was were what when where which while who whom whose " +
   "why will with without would after before during about across between more most other some such only same so too very " +
   "find get make makes made help helps keep use used using affect affects change changes happen happens show tell").split(" ").forEach(function (w) { STOP[w] = 1; });
  // a short list of plurals read as the singular (shared spirit with the solutions library); plus a plain -s rule
  var SAME = { women: "woman", people: "person", children: "child", nights: "night", lives: "life" };

  function norm(s) {
    s = String(s == null ? "" : s);
    if (s.normalize) s = s.normalize("NFKC");
    return s.toLowerCase().replace(SEP, " ").replace(/\s+/g, " ").trim();
  }
  function stem(w) {
    if (SAME[w]) return SAME[w];
    if (/^[a-z]+$/.test(w) && w.length > 3 && /s$/.test(w) && !/(ss|us|is)$/.test(w)) return w.replace(/ies$/, "y").replace(/s$/, "");
    return w;
  }
  // same(): one word in two forms ("simulated", "simulation"; "proposals", "proposed"): Latin words of five letters or
  // more sharing all but their last three letters. Used for partial and definition matches only, never for exact tiers.
  var SUFFIX = /^(.{4,}?)(ing|ed)$/;
  function same(a, b) {
    if (a === b) return true;
    // a short word and its -ing or -ed form (never -er: "work" and "worker" differ) ("work", "working"; Prompt 04A, a general fix)
    var sa = SUFFIX.exec(a), sb = SUFFIX.exec(b);
    if (/^[a-z]{4}$/.test(a) && sb && sb[1] === a) return true;
    if (/^[a-z]{4}$/.test(b) && sa && sa[1] === b) return true;
    if (!/^[a-z]{5,}$/.test(a) || !/^[a-z]{5,}$/.test(b)) return false;
    var n = 0, m = Math.min(a.length, b.length); while (n < m && a[n] === b[n]) n++;
    // a five-letter shared start joins only words of eight letters or fewer, so a short word is never read as the
    // start of a longer, different one ("court", "courtyard"; Prompt 04A, a general fix)
    return n >= Math.max(5, m - 3) && (n >= 6 || Math.max(a.length, b.length) <= 8);
  }
  function words(s) { var n = norm(s); return n ? n.split(" ").map(stem) : []; }
  function script(w) {
    var c = w.codePointAt(0);
    if (c < 0x250) return "Latn";
    if (c >= 0x900 && c < 0x980) return "Deva"; if (c >= 0x980 && c < 0xa00) return "Beng"; if (c >= 0xb80 && c < 0xc00) return "Taml";
    if (c >= 0xd80 && c < 0xe00) return "Sinh"; if (c >= 0xe00 && c < 0xe80) return "Thai"; if (c >= 0x600 && c < 0x700) return "Arab";
    return "Other";
  }
  // An alias may carry a note in brackets ("उष्णतेची लाट (Marathi, as in ...)"); the note is not part of the term.
  function cleanAlias(a) { return String(a).replace(/\s*\([^)]*\)\s*$/, "").trim(); }

  // ---------- the index ----------
  // concepts: [{ id, d, l, a: [aliases], b: [broader], def, inc (the approved include note), status }]; homonyms: [{ term, senses: [{ concept|framework, sense }] }]
  // syn: { word: [words] } (controlled synonyms, an editorial reading)
  function build(opts) {
    var concepts = opts.concepts.slice().sort(function (x, y) { return x.id < y.id ? -1 : 1; });
    var by = {}, forms = [], df = {}, scripts = {}, children = {};
    concepts.forEach(function (c) {
      by[c.id] = c;
      (c.b || []).forEach(function (p) { (children[p] = children[p] || []).push(c.id); });
      var fs = [{ kind: "label", text: c.l }].concat((c.a || []).map(function (a) { return { kind: "alias", text: cleanAlias(a) }; }));
      var seen = {};
      fs.forEach(function (f) {
        var w = words(f.text); if (!w.length) return;
        forms.push({ id: c.id, kind: f.kind, text: f.text, w: w });
        w.forEach(function (t) { if (!seen[t]) { seen[t] = 1; df[t] = (df[t] || 0) + 1; } scripts[script(t)] = 1; });
      });
    });
    var defw = {}, incw = {}, incdf = {};
    var bag = function (txt) { var s = {}; words(txt || "").forEach(function (t) { if (!STOP[t] && t.length > 3) s[t] = 1; }); return s; };
    concepts.forEach(function (c) {
      defw[c.id] = bag(c.def); incw[c.id] = bag(c.inc);
      Object.keys(incw[c.id]).forEach(function (t) { incdf[t] = (incdf[t] || 0) + 1; });
    });
    var hom = {};
    (opts.homonyms || []).forEach(function (h) { hom[words(h.term).join(" ")] = h; });
    // wfac: each Latin label or alias word, the facets whose concepts use it and which concepts (Prompt 05, qualified senses)
    var wfac = {};
    forms.forEach(function (f) { var d = by[f.id].d; f.w.forEach(function (t) { if (STOP[t] || script(t) !== "Latn") return; var e = (wfac[t] = wfac[t] || {}); (e[d] = e[d] || {})[f.id] = 1; }); });
    // parts: each side of a label joined by "and" ("Air conditioning and mechanical cooling"), when it is two words or more, so a
    // question can leave it out by the half a reader says (Phase 6.4C). Used for leaving out only, never as a match.
    var parts = [];
    forms.forEach(function (f) {
      if (f.kind !== "label" || f.w.indexOf("and") < 0) return;
      f.w.join(" ").split(" and ").forEach(function (p) { p = p.split(" "); if (p.length > 1) parts.push({ id: f.id, w: p }); });
    });
    // joined: a label or alias of two words or more, written as one ("coolroof", "airconditioning"; Phase 6.4C): spacing only, whole
    // forms only, seven letters or more, and never a word the vocabulary already holds
    var joined = {};
    forms.forEach(function (f) {
      (f.w.indexOf("and") > 0 ? f.w.join(" ").split(" and ").map(function (p) { return p.split(" "); }) : [f.w]).forEach(function (p) {
        var j = p.join(""); if (p.length > 1 && j.length >= 7 && /^[a-z]+$/.test(j) && !df[j] && !joined[j]) joined[j] = p;
      });
    });
    return { joined: joined, concepts: concepts, by: by, parts: parts, forms: forms, df: df, scripts: scripts, children: children, defw: defw, incw: incw, incdf: incdf, hom: hom, wfac: wfac, syn: opts.syn || {}, generic: opts.generic || 8, scope: opts.scope || 3 };
  }

  // postings: token -> concept ids, by script ("language") and facet (dimension). Deterministic.
  function postings(ix) {
    var out = {};
    ix.forms.forEach(function (f) {
      var d = ix.by[f.id].d;
      f.w.forEach(function (t) {
        var s = script(t); out[s] = out[s] || {}; out[s][d] = out[s][d] || {};
        var p = out[s][d][t] = out[s][d][t] || []; if (p.indexOf(f.id) < 0) p.push(f.id);
      });
    });
    Object.keys(out).forEach(function (s) { Object.keys(out[s]).forEach(function (d) { Object.keys(out[s][d]).forEach(function (t) { out[s][d][t].sort(); }); }); });
    return out;
  }

  // spaced(): the question's words, with a joined form put back into its words
  function spaced(ix, w) { return w.reduce(function (a, t) { return a.concat(Object.prototype.hasOwnProperty.call(ix.joined, t) ? ix.joined[t] : [t]); }, []); }

  // phrase f.w occurs contiguously in q (each position may be one of alternatives alts[i])
  function at(q, w, alts) {
    for (var i = 0; i + w.length <= q.length; i++) {
      var ok = true, viaSyn = false;
      for (var j = 0; j < w.length; j++) {
        if (q[i + j] === w[j]) continue;
        if (alts && (alts[i + j] || []).indexOf(w[j]) >= 0) { viaSyn = true; continue; }
        ok = false; break;
      }
      if (ok) return { pos: i, syn: viaSyn };
    }
    return null;
  }

  var TIER = { id: 1, label: 2, alias: 3, synonym: 4, partial: 5, definition: 6 };
  var MONEY = "T12";   // Finance and allocation: the facet whose words mark the money sense of a shared word
  var TIERNAME = { 1: "concept id", 2: "preferred label", 3: "alias", 4: "controlled synonym (editorial)", 5: "part of the label", 5.25: "part of an alias", 5.5: "scope note (the concept includes)", 6: "definition words or one word of a longer label" };
  var ABSOLUTE = /\b(zero|no)\s+(heat\s+)?(death|deaths|illness|illnesses|risk)\b|\b(guarantee|guarantees|guaranteed|ensure|ensures)\s+(zero|no|safety|full|that)\b|\b(certified|certify|eligible|eligibility)\b/;
  // a question about what the collection has not covered asks about an absence the vocabulary cannot show (Prompt 04A)
  var ABSENT = /\b(place|places|city|cities|country|countries|region|regions|district|districts|database|collection|site|here)\b.*\b(not|never)\s+(yet\s+)?(been\s+)?(covered|included|listed)\b|\b(not|never)\s+(yet\s+)?(been\s+)?(covered|included|listed)\s+(here|in the (database|collection|site))\b/;
  var MEANS = /^(?:what does|does|what is meant by|what is the meaning of)\s+(.+?)\s+mean\b/;

  // Holding frame (05B, proposed D-0050): the money sense of "exposure", "risk" and "loan" when a question names what a
  // lender, insurer or investor holds ("loan book", "credit portfolio", "a bank's balance sheet"). Words of the frame are
  // a short editorial lexicon, never a list of questions. The frame is the holding phrase plus the run of words around
  // it that are risk words, holder words or connectors, at most FRAME_REACH words either side, stopping at the first other
  // word: so when a question adds "and heat-exposed workers" after the holding, the workers stay outside it. A partial match resting only
  // on frame words reads the money sense: it is reported apart as a different sense, never offered as a match.
  var HOLD_HEAD = { portfolio: 1, holding: 1, collateral: 1 };                                  // a holding on its own
  var HOLD_BOOK = { book: 1 };                                                                   // "loan book", "credit book"
  var HOLD_MOD = { loan: 1, credit: 1, lending: 1, mortgage: 1, insurance: 1, underwriting: 1, investment: 1, asset: 1, bond: 1, equity: 1 };
  var HOLDER = { bank: 1, lender: 1, insurer: 1, investor: 1, s: 1, balance: 1, sheet: 1 };
  var RISKW = { exposure: 1, exposed: 1, risk: 1, physical: 1, climate: 1, transition: 1 };
  var JOIN = { of: 1, a: 1, an: 1, the: 1, to: 1, in: 1, on: 1, is: 1, are: 1, its: 1, their: 1, for: 1, how: 1, my: 1, our: 1, your: 1, his: 1, her: 1 };
  var FRAME_REACH = 8;
  function holdingFrame(w) {
    var anchors = [];
    for (var i = 0; i < w.length; i++) {
      if (HOLD_HEAD[w[i]]) anchors.push(i);
      else if (HOLD_BOOK[w[i]] && i > 0 && HOLD_MOD[w[i - 1]]) anchors.push(i);
      else if (w[i] === "sheet" && i > 0 && w[i - 1] === "balance") anchors.push(i);
    }
    if (!anchors.length) return null;
    var inFrame = {};
    var part = function (t) { return RISKW[t] || HOLD_MOD[t] || HOLDER[t] || JOIN[t] || HOLD_HEAD[t] || HOLD_BOOK[t]; };
    anchors.forEach(function (a) {
      inFrame[a] = 1;
      for (var l = a - 1, n = 0; l >= 0 && n < FRAME_REACH && part(w[l]); l--, n++) inFrame[l] = 1;
      for (var r = a + 1, m = 0; r < w.length && m < FRAME_REACH && part(w[r]); r++, m++) inFrame[r] = 1;
    });
    var idx = Object.keys(inFrame).map(Number).sort(function (x, y) { return x - y; });
    var words_ = {}; idx.forEach(function (i) { if (!JOIN[w[i]]) words_[w[i]] = 1; });
    return { words: words_, phrase: idx.map(function (i) { return w[i]; }).join(" "), at: idx };
  }

  function match(ix, q) {
    var hits = {};
    var add = function (id, tier, why, len) {
      var h = hits[id];
      if (!h || tier < h.tier || (tier === h.tier && len > h.len)) hits[id] = { id: id, tier: tier, why: why, len: len || 0 };
    };
    var raw = String(q || ""), m, re = new RegExp(ID.source, "gi");
    while ((m = re.exec(raw))) { var cid = m[0].toUpperCase(); if (ix.by[cid]) add(cid, 1, cid, 9); }
    var w = spaced(ix, words(raw));
    var alts = w.map(function (t) { return (ix.syn[t] || []).map(stem); });
    ix.forms.forEach(function (f) {
      var r = at(w, f.w, null);
      if (r) { add(f.id, TIER[f.kind], f.text, f.w.length); return; }
      r = at(w, f.w, alts);
      if (r) { add(f.id, 3.5 + 0.5, f.text, f.w.length); if (hits[f.id].tier === 4) (hits[f.id].pos = hits[f.id].pos || []).push([r.pos, f.w.length]); }
    });
    // partial: at least half of a label's or an alias's distinctive words (words shared by many concepts, like "heat",
    // count for nothing either way), in any word form; ranked by how rare the matched words are. Label before alias
    // here too: a part of an alias ranks after every part of a label (Prompt 04A).
    var N = ix.concepts.length, idf = function (t) { return Math.log(N / (1 + (ix.df[t] || 0))); };
    var inQ = function (t) { for (var i = 0; i < w.length; i++) if (same(w[i], t)) return true; return false; };
    // Qualified senses (Prompt 05, a general rule for the money sense): when one word of a label, alias or include
    // note matches and the question puts a modifier right before it ("financial exposure", "insurance exposure"), and
    // that modifier is a word mostly used by the finance facet's concepts (MONEY: at least half of the concepts whose
    // labels or aliases use it, in any word form; "measured" is not, "financial" is) but this concept never uses
    // in its own label, aliases, definition or include note, and the head word is a cross-cutting word (used across
    // three facets or more) that no facet using the modifier shares, the question names the money sense, not the
    // physical one ("financial loss" stays with lost earnings: "loss" belongs to one facet). The concept is not offered as a match; it
    // is reported apart as qualified away. Other modifiers ("night cooling", "outdoor exposure") are left alone.
    var qualified = {}, facetsOf = {}, frame = holdingFrame(w);
    // every matched word sits in the holding frame, and the concept's own words never name a holding: the money sense
    var framed = function (id, got) {
      if (!frame || !got.length) return null;
      // each matched word occurs in the question only inside the frame ("exposed" in "workers exposed" is outside it)
      var inside = function (t) { var any = false; for (var i = 0; i < w.length; i++) if (same(w[i], t)) { if (frame.at.indexOf(i) < 0) return false; any = true; } return any; };
      if (!got.every(inside)) return null;
      return { word: got.join(" "), by: frame.phrase, frame: true };
    };
    var mfac = function (m) {
      if (facetsOf[m]) return facetsOf[m];
      var d = {}; Object.keys(ix.wfac || {}).forEach(function (t) { if (same(t, m)) Object.keys(ix.wfac[t]).forEach(function (k) { d[k] = d[k] || {}; Object.keys(ix.wfac[t][k]).forEach(function (id) { d[k][id] = 1; }); }); });
      return (facetsOf[m] = d);
    };
    var own = function (id, m) {
      var c = ix.by[id], txt = [c.l].concat(c.a || [], c.def || "", c.inc || "").join(" ");
      return words(txt).some(function (t) { return same(t, m); });
    };
    var qualifiedBy = function (id, got) {
      if (got.length !== 1) return null;
      for (var i = 1; i < w.length; i++) {
        if (!same(w[i], got[0])) continue;
        var m = w[i - 1];
        if (STOP[m] || m.length < 4 || script(m) !== "Latn") continue;
        var d = mfac(m);
        var n = function (k) { return Object.keys(d[k]).length; }, all = Object.keys(d).reduce(function (a, k) { return a + n(k); }, 0);
        if (!d[MONEY] || n(MONEY) * 2 < all || d[ix.by[id].d] || own(id, m)) continue;
        // the modifier's facets and the facets that use the head word never meet: "outdoor" names people who are
        // exposed (T04), so "outdoor exposure" stays physical; "financial" belongs only to finance and systems facets
        var h = mfac(w[i]);
        if (Object.keys(h).length < 3 || Object.keys(d).some(function (k) { return h[k]; })) continue;
        return { by: m, word: w[i] };
      }
      return null;
    };
    ix.forms.forEach(function (f) {
      if (hits[f.id] && hits[f.id].tier < 5) return;
      if (script(f.w[0]) !== "Latn") return;
      var content = f.w.filter(function (t) { return !STOP[t] && (ix.df[t] || 0) < ix.generic; });
      var got = content.filter(inQ);
      if (!got.length || got.length * 2 < content.length) return;
      if (got.every(function (t) { return /^(not|no|other|instead|rather)$/.test(t); })) return;   // "not" alone names nothing
      var by = qualifiedBy(f.id, got) || framed(f.id, got);
      if (by) { qualified[f.id] = qualified[f.id] || { id: f.id, word: by.word, by: by.by, frame: !!by.frame }; return; }
      add(f.id, f.kind === "alias" ? 5.25 : 5, got.join(" "), got.reduce(function (s, t) { return s + idf(t); }, 0));
    });
    // scope notes (Prompt 04A): a distinctive word of the question that the concept's own approved include note names,
    // where no more than ix.scope concepts' include notes name it; ranked after label and alias parts. Exclude and
    // near-miss notes are never read as matches.
    var cand = w.filter(function (t) { return !STOP[t] && t.length > 3 && /^[a-z]+$/.test(t) && (ix.df[t] || 0) < ix.generic; });
    ix.concepts.forEach(function (c) {
      if (hits[c.id] && hits[c.id].tier <= 5.25) return;
      var inc = Object.keys(ix.incw[c.id] || {});
      var got = cand.filter(function (t) { return inc.some(function (x) { return same(x, t) && (ix.incdf[x] || 0) <= ix.scope; }); });
      if (!got.length) return;
      var by = qualifiedBy(c.id, got) || framed(c.id, got);
      if (by) { qualified[c.id] = qualified[c.id] || { id: c.id, word: by.word, by: by.by, frame: !!by.frame }; return; }
      add(c.id, 5.5, got.join(" "), got.length);
    });
    // definition words: rare words of the question found in a concept's definition (uncertain, shown apart)
    var rare = w.filter(function (t) { return !STOP[t] && t.length > 3 && (ix.df[t] || 0) < ix.generic; });
    ix.concepts.forEach(function (c) {
      if (hits[c.id]) return;
      var got = rare.filter(function (t) { return Object.keys(ix.defw[c.id]).some(function (d) { return same(d, t); }); });
      if (got.length >= 2 && framed(c.id, got)) return;
      if (got.length >= 2) add(c.id, 6, got.join(" "), got.length);
    });
    var out = Object.keys(hits).map(function (k) { return hits[k]; }).sort(function (a, b) {
      return a.tier - b.tier || b.len - a.len || (a.id < b.id ? -1 : 1);
    });
    out.qualified = Object.keys(qualified).sort().filter(function (k) { return !hits[k]; }).map(function (k) { return qualified[k]; });
    out.frame = frame;
    return out;
  }

  // leftOut(): the words a question names only to leave out ("without cool roofs", "shade rather than fans"). After a
  // leaving-out word, the longest whole label or alias that starts there is left out. A loose word there is not: "lose income without triggering
  // cover" still asks about triggers.
  var LEAVE = [["without"], ["not"], ["no"], ["except"], ["excluding"], ["avoid"], ["avoiding"], ["instead", "of"], ["rather", "than"], ["other", "than"],
    ["not", "want"], ["dont", "want"], ["don", "t", "want"]];
  function leftOut(ix, w) {
    var gone = {}, named = {};
    for (var i = 0; i < w.length; i++) LEAVE.forEach(function (l) {
      if (!l.every(function (t, j) { return w[i + j] === t; })) return;
      var s = i + l.length; while (w[s] === "a" || w[s] === "an" || w[s] === "any" || w[s] === "the") s++;
      if (s >= w.length || STOP[w[s]]) return;
      var n = 0, whole = function (p) { return p.length > n && p.every(function (t, j) { return w[s + j] === t; }); };
      ix.forms.forEach(function (f) { if (whole(f.w)) n = f.w.length; });
      ix.parts.forEach(function (p) { if (whole(p.w)) n = p.w.length; });
      for (var k = 0; k < n; k++) gone[s + k] = l.join(" ");
      if (n) { var said = w.slice(s, s + n).join(" "); ix.parts.forEach(function (p) { if (p.w.join(" ") === said) named[p.id] = l.join(" "); }); }
    });
    gone.named = named;
    return gone;
  }

  // search(): the whole question; returns a mode (retrieve, clarify, abstain) and the reasons
  function search(ix, q, opts) {
    opts = opts || {};
    var n = norm(q), w = spaced(ix, words(q)), out = { query: String(q || ""), norm: n, mode: "retrieve", reason: "", concepts: [], uncertain: [], ambiguous: [], broader: [], qualified: [], related: [], clarify: [], leftOut: [] };
    if (!n) { out.mode = "abstain"; out.reason = "Empty query."; return out; }
    if (ABSOLUTE.test(n)) { out.mode = "abstain"; out.reason = "The question asks for a guarantee, certification or eligibility verdict. Common Shade documents evidence and its limits; it does not promise outcomes."; return out; }
    // a word in a script the vocabulary holds no reviewed term in, or an unknown word in a covered non-Latin script
    var gap = w.filter(function (t) { var s = script(t); return s !== "Latn" && !ix.forms.some(function (f) { return f.w.indexOf(t) >= 0; }); });
    if (gap.length) { out.mode = "abstain"; out.reason = "No reviewed term in the vocabulary for: " + gap.join(", ") + ". It is not matched to the nearest concept."; out.gap = gap; return out; }
    if (ABSENT.test(n)) { out.mode = "abstain"; out.reason = "The question asks about what the collection has not covered. The vocabulary can show what is recorded, not what is missing; coverage is reported separately."; return out; }
    var mm = MEANS.exec(n);
    if (mm) {
      var term = words(mm[1]).join(" ");
      if (ix.hom[term]) { out.mode = "clarify"; out.reason = "\"" + term + "\" has more than one recorded sense."; out.ambiguous = ix.hom[term].senses; return out; }
      var exact = ix.forms.filter(function (f) { return f.w.join(" ") === term; });
      if (!exact.length) { out.mode = "abstain"; out.reason = "\"" + term + "\" is not a term in the vocabulary. It is not matched to the nearest concept."; out.gap = [term]; return out; }
    }
    if (ix.hom[w.join(" ")]) { out.mode = "clarify"; out.reason = "\"" + w.join(" ") + "\" has more than one recorded sense."; out.ambiguous = ix.hom[w.join(" ")].senses; return out; }
    Object.keys(ix.hom).forEach(function (h) { if (at(w, h.split(" "), null)) out.ambiguous = out.ambiguous.concat(ix.hom[h].senses.map(function (s) { return Object.assign({ term: h }, s); })); });
    var held = {}; out.ambiguous.forEach(function (s) { if (s.concept) held[s.concept] = 1; });
    var hits = match(ix, q);
    out.qualified = (hits.qualified || []).map(function (x) { return { id: x.id, label: ix.by[x.id].l, dimension: ix.by[x.id].d, frame: !!x.frame,
      matched: x.frame ? "\"" + x.word + "\" is read with \"" + x.by + "\": what a lender, insurer or investor holds, a different sense, not a match"
        : "\"" + x.word + "\" is qualified as \"" + x.by + " " + x.word + "\": a different sense, not a match" }; });
    // a term the question names only to leave out is listed apart: never a match, and never hidden
    var gone = leftOut(ix, w), onlyGone = function (h) {
      var seen = null, named = words(h.why);
      for (var i = 0; i < w.length; i++) if (!STOP[w[i]] && named.some(function (t) { return same(t, w[i]); })) { if (!gone[i]) return null; seen = gone[i]; }
      return seen;
    };
    // a term reached only through a synonym of a left-out word is left out with it ("not fans" also leaves out moving air)
    var viaGone = function (h) { return h.tier === 4 && h.pos && h.pos.every(function (p) { for (var i = p[0]; i < p[0] + p[1]; i++) if (!gone[i]) return false; return true; }) ? gone[h.pos[0][0]] : null; };
    var namesAll = function (label) { var l = words(label).filter(function (t) { return !STOP[t]; }); return l.length > 1 && l.every(function (t) { return w.some(function (x) { return same(t, x); }); }); };
    hits.forEach(function (h) {
      var c = ix.by[h.id], row = { id: h.id, label: c.l, dimension: c.d, matched: (TIERNAME[h.tier] || TIERNAME[Math.floor(h.tier)]) + ": " + h.why, tier: h.tier, status: c.status };
      // a sense of an ambiguous term is held back unless the question names it another way (its label or alias)
      // or names every word of its label in another order ("duration of heat exposure" names Exposure duration)
      if (held[h.id] && h.tier > 3 && !namesAll(c.l)) return;
      var by = viaGone(h) || onlyGone(h) || (h.tier >= 5 && gone.named[h.id]);
      if (by) { if (h.tier <= 4 || gone.named[h.id]) out.leftOut.push({ id: h.id, label: c.l, dimension: c.d, matched: "named after \"" + by + "\": your question leaves it out, so it is not a match" }); return; }
      (h.tier >= 6 ? out.uncertain : out.concepts).push(row);
    });
    if (opts.explore === "broader") {
      var have = {}; out.concepts.forEach(function (r) { have[r.id] = 1; });
      out.concepts.forEach(function (r) { (ix.by[r.id].b || []).forEach(function (p) { if (!have[p]) { have[p] = 1; out.broader.push({ id: p, label: ix.by[p].l, from: r.id, matched: "broader exploration, asked for: not a match" }); } }); });
    }
    var fq = out.qualified.filter(function (x) { return x.frame; });
    if (hits.frame && fq.length) {
      // the question names a holding: say what the vocabulary lacks, offer the senses it does hold as a choice, and
      // name related approved terms, each labelled; nothing here is a match and no draft term is ever offered
      out.frame = { sense: "holding", phrase: hits.frame.phrase };
      var seenD = {}; out.clarify = [];
      fq.forEach(function (x) { if (!seenD[x.dimension]) { seenD[x.dimension] = 1; out.clarify.push({ dimension: x.dimension, concepts: fq.filter(function (y) { return y.dimension === x.dimension; }).map(function (y) { return { id: y.id, label: y.label }; }) }); } });
      var have = {}; out.concepts.forEach(function (r) { have[r.id] = 1; }); fq.forEach(function (r) { have[r.id] = 1; });
      out.related = ix.concepts.filter(function (c) {
        if (have[c.id] || c.status && c.status !== "approved") return false;
        var dw = words((c.def || "") + " " + (c.inc || ""));
        return dw.some(function (t) { return t === "lender" || t === "insurer" || t === "investor"; }) || (c.d === MONEY && dw.indexOf("risk") >= 0);
      }).map(function (c) { return { id: c.id, label: c.l, matched: "related term, not a match: its definition speaks of a lender, insurer or investor, or of risk in finance" }; });
    }
    if (!out.concepts.length && out.frame) {
      out.mode = "abstain";
      out.reason = "The question asks about the risk or exposure of what a lender, insurer or investor holds (\"" + out.frame.phrase + "\"). The approved vocabulary has no term for that, so nothing is matched to people exposed to heat or to the terms of a loan instead.";
      out.gap = [out.frame.phrase];
    } else if (!out.concepts.length) {
      out.mode = "abstain";
      out.reason = out.leftOut.length ? "The question names " + out.leftOut.map(function (x) { return x.label; }).join(", ") + " only to leave it out, and nothing else in it matches a term." : out.uncertain.length ? "Only definition words matched; those results are shown apart as uncertain." : "No concept matched. Nothing is widened without asking.";
    }
    return out;
  }

  // ---------- record filters ----------
  // records: [{ id, label, tags: { T03: [ids] }, electricity: { state, quote, field } }]
  // f: { dims: { T03: [ids] }, exclude: [ids], electricity: "none" }
  function filter(records, f, ancestorsOf) {
    f = f || {};
    var dims = f.dims || {}, ex = f.exclude || [], res = { matched: [], uncertain: [], excluded: [], counts: {} };
    var within = function (tagIds, want) {
      for (var i = 0; i < tagIds.length; i++) { if (want.indexOf(tagIds[i]) >= 0) return tagIds[i]; var up = ancestorsOf ? ancestorsOf(tagIds[i]) : []; for (var j = 0; j < up.length; j++) if (want.indexOf(up[j]) >= 0) return tagIds[i]; }
      return null;
    };
    records.forEach(function (r) {
      var why = [], all = [];
      Object.keys(r.tags || {}).forEach(function (d) { all = all.concat(r.tags[d]); });
      var hitEx = ex.filter(function (x) { return all.indexOf(x) >= 0; });
      if (hitEx.length) { res.excluded.push({ id: r.id, why: "excluded: tagged " + hitEx.join(", ") }); return; }
      var ok = Object.keys(dims).sort().every(function (d) { var t = within((r.tags || {})[d] || [], dims[d]); if (t) why.push(d + ": " + t); return !!t; });
      if (!ok) return;
      if (f.electricity === "none") {
        var e = r.electricity || { state: "unknown" };
        if (e.state === "independent") why.push("needs no electricity: " + e.quote);
        else if (e.state === "dependent") { res.excluded.push({ id: r.id, why: "excluded: the record says it needs electricity (" + e.quote + ")" }); return; }
        else { res.uncertain.push({ id: r.id, label: r.label, why: why.concat(e.state === "unknown" ? "electricity need: not stated in the record (unknown)" : "electricity need: " + e.quote) }); return; }
      }
      res.matched.push({ id: r.id, label: r.label, why: why });
    });
    res.counts = { matched: res.matched.length, uncertain: res.uncertain.length, excluded: res.excluded.length };
    if (!res.matched.length) {
      res.empty = { reset: "Clear all filters", related: [] };
      Object.keys(dims).sort().forEach(function (d) { res.empty.related.push({ label: "Search again without the " + d + " filter", drop: d }); });
      if (f.electricity) res.empty.related.push({ label: "Search again without \"needs no electricity\" (records that say nothing are listed apart)", drop: "electricity" });
      if (ex.length) res.empty.related.push({ label: "Search again without the exclusions", drop: "exclude" });
    }
    return res;
  }

  return { norm: norm, same: same, words: words, script: script, cleanAlias: cleanAlias, build: build, postings: postings, match: match, search: search, filter: filter, TIERNAME: TIERNAME, STOP: STOP };
});
