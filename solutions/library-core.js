/* Solutions library: the rules shared by the page (solutions/library.js), the builder (tools/build-solutions.js) and
   the checks (tools/check-solutions-scale.js). UMD, no dependencies.
   - words(): search matches from the start of a word: "cool" finds "cooling", "roof" finds "roofs" but never "proof"
     or "waterproofing". Words are runs of Unicode letters, numbers and combining marks; a short list of plurals is read
     as the singular, and every word typed must be in the same record.
   - SYN: "What are you trying to protect?" A word a reader types is widened to the words records use for it (a
     synonym dictionary, labelled an editorial reading). A synonym only widens a search; it never adds evidence.
   - match(): one record against every filter; filters need positive evidence (a record matches "suits dry heat" only
     when its own data says so; a blank never matches).
   - PER: summaries per page, fixed so a page number always means the same records for the same filters. */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.CS_SOLCORE = factory();
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";
  var PER = 24;
  var SEP; try { SEP = new RegExp("[^\\p{L}\\p{N}\\p{M}]+", "u"); } catch (e) { SEP = /[^0-9a-zÀ-￿]+/; }
  var SAME = { roofs: "roof", fans: "fan", schools: "school", trees: "tree", workers: "worker", markets: "market", crops: "crop", animals: "animal", homes: "home", clinics: "clinic" };
  // what readers type, widened to the words records use; each key is a word a reader might type, each value the words
  // a record may hold instead. Editorial: it widens a search and never decides what a record is.
  var SYN = {
    children: ["child", "school", "pupil", "student", "infant"], child: ["children", "school", "pupil"], kids: ["children", "school", "child"],
    elderly: ["older", "aged"], old: ["older", "aged"], older: ["elderly", "aged"],
    cattle: ["dairy", "cow", "livestock", "heifer"], cows: ["dairy", "cow", "cattle", "livestock"], livestock: ["cattle", "dairy", "poultry", "goat", "sheep", "animal"], animal: ["livestock", "cattle", "poultry"],
    chicken: ["poultry", "broiler", "hen"], chickens: ["poultry", "broiler", "hen"], poultry: ["broiler", "hen", "chicken"],
    fish: ["aquaculture", "pond", "shrimp", "fisheries"], shrimp: ["aquaculture", "pond"],
    crop: ["wheat", "rice", "maize", "farm", "seed"], farm: ["crop", "farmer", "agriculture"], farmers: ["farm", "farmer", "crop"],
    food: ["produce", "harvest", "market", "cold"], vegetables: ["produce", "vegetable"], fruit: ["produce"],
    worker: ["work", "workplace", "labour", "employer"], job: ["work", "workplace", "worker"], labour: ["work", "worker"],
    house: ["home", "housing", "dwelling"], home: ["house", "housing", "household"], slum: ["informal", "settlement"],
    hospital: ["clinic", "health", "facility"], clinic: ["health", "hospital", "facility"], sick: ["illness", "health", "clinic"],
    stroke: ["exertional", "heatstroke"], heatstroke: ["stroke", "exertional"],
    money: ["finance", "insurance", "cash", "fund", "payment"], insurance: ["insurer", "payout", "parametric"], cash: ["transfer", "payment"],
    warning: ["alert", "early", "forecast"], alert: ["warning", "early"], sms: ["message", "alert", "warning"],
    shade: ["shading", "canopy", "awning", "tree"], trees: ["tree", "green", "canopy"], power: ["electricity", "energy", "grid", "solar"],
    water: ["drinking", "hydration", "wetting", "spray"], ac: ["air", "conditioner", "conditioning"], fan: ["ventilation", "air"]
  };
  var nf = function (t) { t = String(t || "").toLowerCase(); return t.normalize ? t.normalize("NFC") : t; };
  function words(t) { return nf(t).split(SEP).filter(Boolean).map(function (w) { return SAME[w] || w; }); }
  // each word typed becomes a set of alternatives: the word itself and its synonyms
  function asked(t) { return words(t).map(function (w) { return [w].concat(SYN[w] || []); }); }
  function hasAll(toks, alts) {
    return alts.every(function (opts) {
      for (var j = 0; j < opts.length; j++) for (var i = 0; i < toks.length; i++) if (toks[i].lastIndexOf(opts[j], 0) === 0) return true;
      return false;
    });
  }
  var inList = function (list, v) { return (" " + (list || "") + " ").indexOf(" " + v + " ") >= 0; };
  // f: { type, set, clim, ev, eq, eqs, city, loop }; e: an index entry; toks: words(e.q)
  function match(e, toks, alts, f) {
    if (f.type && e.t !== f.type) return false;
    if (f.set && !inList(e.set, f.set)) return false;
    if (f.clim && !inList(e.clim, f.clim)) return false;
    if (f.ev && e.best !== "measured" && e.best !== "evaluated") return false;
    if (f.city) { var cl = (e.cl || "").split(" "), want = f.city + ":" + (f.loop || ""), hit = false;
      for (var i = 0; i < cl.length; i++) if (f.loop ? cl[i] === want : cl[i].indexOf(f.city + ":") === 0) { hit = true; break; }
      if (!hit) return false; }
    if (f.eq) { var inc = inList(e.eqi, f.eq), req = inList(e.eqr, f.eq);
      if (!(f.eqs === "any" ? inc || req : f.eqs === "na" ? !inc && !req : inc)) return false; }
    return !alts.length || hasAll(toks, alts);
  }
  function filter(entries, toksOf, f, q) {
    var alts = asked(q || ""), out = [];
    for (var i = 0; i < entries.length; i++) if (match(entries[i], toksOf(i), alts, f)) out.push(entries[i]);
    return out;
  }
  function pages(n) { return Math.max(1, Math.ceil(n / PER)); }
  return { PER: PER, SYN: SYN, words: words, asked: asked, hasAll: hasAll, match: match, filter: filter, pages: pages };
});
