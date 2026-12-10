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
    const rs = ((D.words.committee || {}).roles || [["seek"]]).map(x => x[0]);
    return { c: pickOne(q.c, cs, ""), a: pickOne(q.a, as, ""), i: pickOne(q.i, is, ""), r: pickOne(q.r, rs, rs[0]) };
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

  // the four common questions for the country, answered only from its shown lines; otherwise the "not found" words
  function commonLines(D, c, md) {
    const Cw = D.words.common, C = D.countries[c];
    if (!Cw || !C || !C.common) return [];
    return [md ? `## ${Cw.h}` : Cw.h.toUpperCase(), ...C.common.map(a => `- ${a.q} ${a.lines.length ? a.lines.join(" ") : `${Cw.none}.`}`), Cw.note, ""];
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
      ...commonLines(D, r.q.c, md),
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

  // ---------- Phase 2 of briefs/csr-100x-prompt.md: the workbook ----------
  // the reader's own figures: a number of zero or more, or null (empty or not a number); no defaults, no conversion
  // fill a word template: "Year {n}" with { n: 2 }; the words travel to the page as data, so they hold no functions
  const fill = (t, o) => String(t).replace(/\{(\w+)\}/g, (m, k) => k in o ? o[k] : m);
  const num = v => { if (v == null) return null; const t = String(v).trim(); if (!t) return null; if (!/^\d+(\.\d+)?$/.test(t)) return NaN; return Number(t); };
  function cleanPlan(p, D) {
    p = p || {}; const ok = D.words.plan.payers.map(x => x[0]), pay = v => ok.includes(v) ? v : "";
    return { cap: num(p.cap), run: num(p.run), cur: String(p.cur || "").trim().slice(0, 12), capBy: pay(p.capBy), y1: pay(p.y1), y2: pay(p.y2), y3: pay(p.y3), after: pay(p.after) };
  }
  // three years of the plan: the total, what CSR money covers and the years with no payer named. Arithmetic on the
  // reader's figures only; rounding to two places keeps decimals honest without hiding them.
  function plan(p, D) {
    p = cleanPlan(p, D);
    const r2 = x => Math.round(x * 100) / 100, bad = [p.cap, p.run].some(x => Number.isNaN(x));
    const years = ["y1", "y2", "y3"].map((k, i) => ({ n: i + 1, payer: p[k] }));
    const gaps = years.filter(y => !y.payer || y.payer === "none").map(y => y.n);
    const have = p.cap != null && p.run != null && !bad;
    const total = have ? r2(p.cap + 3 * p.run) : null;
    const csr = have ? r2((p.capBy === "csr" ? p.cap : 0) + p.run * years.filter(y => y.payer === "csr").length) : null;
    return { p, bad, years, gaps, total, csr, after: p.after && p.after !== "none" ? p.after : "" };
  }
  function planText(D, pl, md) {
    const P = D.words.plan, L = v => label(P.payers, v) || "-";
    const f = x => x == null || Number.isNaN(x) ? "[not entered]" : `${x}${pl.p.cur ? ` ${pl.p.cur}` : ""}`;
    const out = [md ? `## ${P.md}` : P.md.toUpperCase(),
      `- ${P.cap}: ${f(pl.p.cap)}${pl.p.capBy ? ` (${L(pl.p.capBy)})` : ""}`, `- ${P.run}: ${f(pl.p.run)}`,
      ...pl.years.map(y => `- ${fill(P.year, { n: y.n })}: ${y.payer ? L(y.payer) : "[not entered]"}`),
      `- ${P.after}: ${pl.after ? L(pl.after) : "[not entered]"}`];
    if (pl.total != null) out.push(`- ${fill(P.total, { t: f(pl.total) })}`, `- ${fill(P.csr, { c: f(pl.csr), t: f(pl.total) })}`);
    if (pl.gaps.length) out.push(`- ${fill(P.gap, { years: pl.gaps.map(n => `year ${n}`).join(", ") })}`);
    if (!pl.after) out.push(`- ${P.noAfter}`);
    return out.join("\n");
  }
  // which pot pays for what: Common Shade's labelled reading for the protection, and the country's checked lines that
  // speak about a public body or a city (tagged so, not "all")
  function pots(D, r) {
    const Pt = D.words.pots, C = D.countries[r.q.c];
    const lines = C.lines.filter(l => (l.i || []).some(t => t === "public" || t === "city"));
    return { reading: Pt.by_action[r.q.a] || [], lines };
  }
  // the lines that name the chosen implementer itself
  const implLines = (D, r) => D.countries[r.q.c].lines.filter(l => (l.i || []).includes(r.q.i));
  function committee(D, r, md) {
    const C = D.words.committee, h = t => md ? `## ${t}` : t.toUpperCase();
    return [md ? `# ${C.md}: ${r.action}, ${r.country}` : `${C.md}: ${r.action}, ${r.country}`, "", D.note, "",
      h(C.h), ...[...C.all, ...(D.countries[r.q.c].questions || [])].map(t => `- ${t}`), "",
      h(C.look), ...C.lookFor.map(t => `- ${t}`), "", ...commonLines(D, r.q.c, md), D.words.note.end].join("\n");
  }
  return { clean, pick, note, checklist, label, fill, commonLines, num, cleanPlan, plan, planText, pots, implLines, committee };
});
