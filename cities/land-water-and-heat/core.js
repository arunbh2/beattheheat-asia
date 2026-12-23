/* Where will the water and shade come from? (/cities/land-water-and-heat/): the rules shared by the builder
   (tools/build-land-water.js), the city pages, the page script (guide.js) and the check (tools/check-land-water.js).
   eligible() is the one place that decides what a city may be offered. A landscape map describes the area around a
   place; it never says which source supplies a tap. */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.CS_LW = factory();
}(typeof self !== "undefined" ? self : this, function () {
  "use strict";
  // what a city may be offered. city: { id, country }; places: the records in data/land-water-heat/places.json
  //   none       outside India: nothing from this module appears on the page
  //   field      in India, but the map tool does not list the place, lists only part of it, or it was never tested
  //   landscape  in India, listed under the provider's own label, and its figures loaded when tested
  function eligible(city, places) {
    if (!city || city.country !== "India") return { route: "none", place: null, landscape: false };
    var p = null;
    (places || []).forEach(function (x) { if (x.id === city.id && x.country === "India") p = x; });
    var e = p && p.explorer, ok = !!(e && e.listed === true && e.data === true && !e.partial && e.tested && e.state && e.district && e.tehsils && e.tehsils.length);
    return { route: ok ? "landscape" : "field", place: p, landscape: ok };
  }
  // the questions of the field brief, in order. What people report and what someone saw are asked apart
  var QUESTIONS = [
    ["place", "Place, setting, occupied time and decision", "For example: the east gate of a market, 11 am to 3 pm, where a water point could go. No home addresses."],
    ["who", "Who needs protection, and who has a say?", "Groups and roles, not names."],
    ["map", "What does the landscape source show?", "Name the source, date, unit and scale. “Not looked at” is a useful answer."],
    ["supply", "What actually supplies or serves this site? What is the evidence?", "A record, a person’s role, or “We do not know yet”."],
    ["said", "What did people report?", "Their words, by role, with the date."],
    ["seen", "What did someone observe?", "What was counted or seen, where and when. Keep it apart from what people said."],
    ["unknown", "What remains unknown, disputed or out of date?", ""],
    ["action", "What action could be tried, and what is the alternative?", ""],
    ["burden", "Who could be burdened or left out?", ""],
    ["upkeep", "Who installs it, pays for upkeep and responds when it fails?", "Write “proposed” until they agree. Unknown cost is not zero. Think of buying, running, repairs, replacement, power, water and staff time."],
    ["measure", "What will we measure, out of what total, when and by whom?", ""],
    ["next", "Who will check the outstanding question, and by what date?", "A role and a date."]
  ];
  var EMPTY = "Not filled in", MAX = 2000;
  function clean(a) {
    var o = {};
    QUESTIONS.forEach(function (q) { var v = a && typeof a[q[0]] === "string" ? a[q[0]] : ""; o[q[0]] = v.replace(/[\u0000-\u0009\u000b-\u001f]/g, " ").slice(0, MAX).trim(); });
    return o;
  }
  // the brief as plain text. A blank stays "Not filled in": never a zero, a "no" or a finding
  function text(a, title) {
    var c = clean(a);
    return [title || "Field brief: land, water and heat", ""].concat(QUESTIONS.map(function (q, i) { return (i + 1) + ". " + q[1] + "\n" + (c[q[0]] || EMPTY) + "\n"; }))
      .concat(["What people report, what someone saw and what a map shows are three different things.", "From Common Shade: beattheheat.asia/cities/land-water-and-heat/"]).join("\n");
  }
  function filled(a) { var c = clean(a); return QUESTIONS.filter(function (q) { return c[q[0]]; }).length; }
  // the address carries an approved city id and nothing else; anything unknown is ignored
  function cityFrom(search, ids) {
    var m = /[?&]city=([a-z0-9-]{1,40})(?:&|$)/.exec(search || ""); return m && ids.indexOf(m[1]) >= 0 ? m[1] : "";
  }
  return { eligible: eligible, QUESTIONS: QUESTIONS, EMPTY: EMPTY, clean: clean, text: text, filled: filled, cityFrom: cityFrom };
}));
