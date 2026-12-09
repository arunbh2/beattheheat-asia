// Common Shade: the thinking behind "Design a cool-hours experiment" on /community-cooling-spaces/. Pure functions shared
// by the page script (cooling-spaces.js) and tools/check-cooling-spaces.js. It reads only the data the build passes in
// (toolData() in tools/cooling-spaces-text.js): who, when, climate and up to four ideas in; the principles the mix
// touches and leaves open, gaps in time, climate notes, risks, conditions and what to measure out. No score, no ranking.
(function (root) {
  "use strict";
  const uniq = a => a.filter((x, i) => a.indexOf(x) === i);
  // a choice from the address or the form, kept only where the data knows it
  function clean(q, D) {
    q = q || {};
    const list = v => (Array.isArray(v) ? v : String(v || "").split(",")).map(s => String(s).trim()).filter(Boolean);
    const who = uniq(list(q.who)).filter(w => D.who.some(x => x.id === w));
    const when = D.when.some(x => x.id === q.when) ? q.when : "";
    const climate = D.climate.some(x => x.id === q.climate) ? q.climate : "";
    const ideas = uniq(list(q.ideas).map(Number)).filter(n => D.ideas.some(x => x.n === n)).slice(0, D.words.max);
    return { who, when, climate, ideas };
  }
  function design(D, q) {
    const ideas = q.ideas.map(n => D.ideas.find(x => x.n === n));
    if (!ideas.length) return { ok: false };
    const serves = uniq([].concat(...ideas.map(x => x.serves)));
    const touched = D.principles.filter(p => serves.includes(p.id));
    const open = D.principles.filter(p => !serves.includes(p.id));
    const reach = h => ideas.some(x => x.hours === h || x.hours === "both");
    const gaps = [];
    if ((q.when === "night" || q.when === "both") && !reach("night")) gaps.push(D.words.nightGap);
    if ((q.when === "day" || q.when === "both") && !reach("day")) gaps.push(D.words.dayGap);
    const climate = q.climate ? ideas.filter(x => x.climate && x.climate[q.climate]).map(x => ({ n: x.n, h: x.h, note: x.climate[q.climate] })) : [];
    const risks = D.risks.filter(r => ideas.some(x => x.watch.includes(r.id)));
    const fit = q.who.length ? ideas.filter(x => !q.who.some(w => x.who.includes(w))).map(x => ({ n: x.n, h: x.h })) : [];
    const cond = uniq([].concat(...q.who.map(w => (D.who.find(x => x.id === w) || {}).conditions || [])));
    const conditions = cond.map(c => D.conditions[c]).filter(Boolean);
    const measure = ideas.map(x => ({ n: x.n, h: x.h, m: x.measure })).concat(D.always.map(m => ({ n: 0, h: "", m })));
    return { ok: true, ideas, touched, open, gaps, climate, risks, fit, conditions, measure };
  }
  const label = (list, id) => (list.find(x => x.id === id) || {}).label || "";
  // a one-line heading for the sketch, from the choices only
  function heading(D, q) {
    const parts = [];
    if (q.who.length) parts.push("for " + q.who.map(w => label(D.who, w).toLowerCase()).join(", "));
    if (q.when) parts.push(label(D.when, q.when).toLowerCase());
    if (q.climate) parts.push(label(D.climate, q.climate).toLowerCase());
    return parts.join("; ");
  }
  // the sketch as plain text, for a message, a note or a meeting
  function plain(D, q, r) {
    const W = D.words, L = [W.h + (heading(D, q) ? ": " + heading(D, q) : ""), ""];
    L.push("Ideas to test:"); r.ideas.forEach(x => L.push(`- ${x.n}. ${x.h}`));
    if (r.gaps.length) { L.push(""); r.gaps.forEach(g => L.push(g)); }
    if (r.fit.length) { L.push(""); r.fit.forEach(x => L.push(`${x.n}. ${x.h} ${W.fitNote}`)); }
    r.climate.forEach(c => L.push(`${c.n}. ${c.h}: ${c.note}`));
    L.push("", W.touched + ":"); r.touched.forEach(p => L.push(`- ${p.h}`));
    if (r.open.length) { L.push("", W.open + ":"); r.open.forEach(p => L.push(`- ${p.h}: ${p.ask}`)); }
    if (r.risks.length) { L.push("", W.watch + ":"); r.risks.forEach(x => L.push(`- ${x.h}. ${x.text}`)); }
    if (r.conditions.length) { L.push("", W.conditions + ":"); r.conditions.forEach(c => L.push(`- ${c}`)); }
    L.push("", W.measure + ":"); r.measure.forEach(m => L.push(`- ${m.n ? m.n + ". " : ""}${m.m}`));
    return L.join("\n");
  }
  const api = { clean, design, heading, plain };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.CCSCORE = api;
})(typeof self !== "undefined" ? self : this);
