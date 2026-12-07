// Common Shade: the choosing behind the remaining Phase 3 tools of briefs/new-pages-100x-prompt.md ("Find heat in a
// budget", "Where heat enters a loan or an investment", "Choose a cooling tier for a place", "Follow one crop from seed
// to plate", "What a continuity plan for people would add" and "Use this report in a meeting"). Pure functions shared by
// the page script (lens-tool.js), the builder (tools/build-lens-tools.js) and tools/check-lens-tools.js. It reads only the
// items the build passes in, each already joined to a checked line; it gives no score and makes no recommendation.
(function (root) {
  "use strict";
  // a choice from the address or the form, kept only when the tool knows it; a choice without a placeholder (ph: null)
  // falls back to its first option, so it never blocks the result
  function clean(q, dims) {
    q = q || {}; const o = {};
    (dims || []).forEach(d => { const vals = d.opts.map(x => x[0]); o[d.name] = vals.includes(q[d.name]) ? q[d.name] : (d.ph ? "" : vals[0]); });
    return o;
  }
  // an item fits a choice when every dimension it names includes the value chosen
  const fits = (x, q) => Object.keys(x.t || {}).every(k => (x.t[k] || []).includes(q[k]));
  // the items for a choice, grouped in the tool's order; empty groups are left out
  function pick(tool, q) {
    if (!tool || (tool.dims || []).some(d => d.ph && !q[d.name])) return { ok: false };
    const mine = (tool.items || []).filter(x => fits(x, q));
    const groups = (tool.groups || []).map(([id, h]) => ({ id, h, items: mine.filter(x => x.g === id) })).filter(g => g.items.length);
    return { ok: true, groups, count: mine.length, other: (tool.items || []).length - mine.length };
  }
  // the result as plain text, for an email or a meeting note
  function plain(r, head, W) {
    const lines = [head, ""];
    r.groups.forEach(g => {
      lines.push(g.h);
      g.items.forEach(x => {
        const src = x.basis.src ? ` (${x.basis.src.label}, ${x.basis.src.url})` : "";
        lines.push(x.q ? `- ${x.q}\n  ${W.why}: ${x.basis.text}${src}` : `- ${x.basis.text}${src}`);
      });
      lines.push("");
    });
    return lines.join("\n").trim();
  }
  const label = (d, v) => ((d.opts.find(x => x[0] === v) || [, v])[1]);
  const heading = (tool, q) => tool.dims.map(d => label(d, q[d.name])).join(" · ");
  const API = { clean, fits, pick, plain, heading };
  if (typeof module !== "undefined" && module.exports) module.exports = API; else root.LTCORE = API;
})(typeof window !== "undefined" ? window : this);
