// Common Shade: the rules behind "Prepare a CSR proposal for heat" (/understand/csr/#prepare), shared by the page script
// (csr.js), the build (tools/build-csr.js) and the check (tools/check-csr.js). Given a country, a heat protection and
// who would carry it out, it picks the checked lines that speak to that choice, Common Shade's reading of where the
// protection could sit among the country's own rules, the questions a CSR committee tends to ask, and writes a concept
// note and a checklist. No score, no eligibility verdict: the reading is labelled, and the note says it is not advice.
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.CSRCORE = factory();
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";
  const pickOne = (v, list, dflt) => list.includes(v) ? v : dflt;
  function clean(q, D) {
    q = q || {};
    const cs = Object.keys(D.countries), as = D.words.action.map(x => x[0]), is = D.words.impl.map(x => x[0]);
    return { c: pickOne(q.c, cs, ""), a: pickOne(q.a, as, ""), i: pickOne(q.i, is, "") };
  }
  const label = (list, v) => (list.find(x => x[0] === v) || [, v])[1];
  const hits = (tags, v) => !tags || !tags.length || tags.includes("all") || tags.includes(v);

  // what the country's checked lines say about this choice
  function pick(D, q) {
    q = clean(q, D);
    if (!q.c || !q.a || !q.i) return { ok: false, q };
    const C = D.countries[q.c], W = D.words;
    const rules = C.lines.filter(l => hits(l.a, q.a) && hits(l.i, q.i));
    const fit = (C.fit && (C.fit[q.a] || C.fit.all)) || null;
    const asks = [...W.questions.all, ...(W.questions.by_action[q.a] || []), ...(W.questions.by_impl[q.i] || []), ...(C.questions || [])];
    const checks = [...W.checklist.all, ...(W.checklist.by_impl[q.i] || []), ...(C.checklist || [])];
    return { ok: true, q, country: C.name, kind: C.kind, action: label(W.action, q.a), impl: label(W.impl, q.i), rules, fit, asks, checks };
  }

  // the concept note, as plain text (copy) and Markdown (download); headings follow W.note
  function note(D, r, md) {
    const W = D.words.note, h = t => md ? `## ${t}` : t.toUpperCase(), li = t => `- ${t}`;
    const src = l => l.src ? ` (${l.src.label}${md ? `, ${l.src.url}` : ""})` : "";
    return [md ? `# ${W.title}: ${r.action}, ${r.country}` : `${W.title}: ${r.action}, ${r.country}`, "", D.note, "",
      h(W.what), ...W.what_lines.map(t => li(t.replace("{action}", r.action.toLowerCase()).replace("{impl}", r.impl.toLowerCase()))), "",
      h(W.why), ...W.why_lines.map(li), "",
      h(W.rule), li(`${r.country}: ${r.kind}`), ...r.rules.map(l => li(l.text + src(l))),
      ...(r.fit ? [li(`${W.reading}: ${r.fit}`)] : []), "",
      h(W.who), li(r.impl), ...W.who_lines.map(li), "",
      h(W.cost), ...W.cost_lines.map(li), "",
      h(W.measure), ...W.measure_lines.map(li), "",
      h(W.asks), ...r.asks.map(li), "",
      W.end].join("\n");
  }
  function checklist(D, r, md) {
    const box = t => md ? `- [ ] ${t}` : `[ ] ${t}`;
    return [`${D.words.checklist.title}: ${r.action}, ${r.country}`, "", D.note, "", ...r.checks.map(box)].join("\n");
  }
  return { clean, pick, note, checklist, label };
});
