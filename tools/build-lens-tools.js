// Common Shade: puts the remaining Phase 3 tools of briefs/new-pages-100x-prompt.md on their pages (the words are in
// tools/lens-tools-text.js; the choosing is lens-tool/lens-tool-core.js, shared by the page script lens-tool/lens-tool.js
// and tools/check-lens-tools.js). Called by tools/build-pages.js once the lens, security and report pages are written:
// each page gets its tool between <!--lt--> markers, before its first section, with a link at the start of "On this
// page", its stylesheet and scripts in the head, and the resolved items as window.LTOOL. An item names its line by a
// short piece of the line's own words; resolve() finds the one line on the page that holds it (and stops the build,
// naming the words, when none or several do), follows a primary-text line that replaced it, and drops the item while
// the line is held, naming it in the build output. Safe to rerun.
"use strict";
const fs = require("fs"), path = require("path");
const T = require("./lens-tools-text.js"), G = require("./source-gate.js");
const ROOT = path.join(__dirname, "..");

const strip = s => String(s || "").replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();
// every line a page carries, with whether it is shown; a line can be replaced by a primary-text line (key/over)
function pool(slug) {
  const F = require("./fund-lenses-text.js"), S = require("./system-lenses-text.js"), H = require("./heat-security-text.js");
  const R = require("./heat-reports-text.js"), W = require("./wb-heat-text.js");
  const lens = (M, p) => { const all = M.ALL(p), shown = new Set(M.gate(all).shown); return all.map(c => ({ c, text: c.cells ? `${c.cells.join(", ")}: ${c.text}` : c.text, shown: shown.has(c) })); };
  const plain = (M, list, text = c => c.text) => list.map(c => ({ c, text: strip(text(c)), shown: M.ok(c) }));
  const fl = F.PAGES.find(p => p.slug === slug), sl = S.PAGES.find(p => p.slug === slug);
  if (slug === "fund/banks-regulators" || slug === "fund/private-capital") return [...lens(F, F.BR), ...lens(F, F.PC)];
  if (fl) return lens(F, fl);
  if (sl) return lens(S, sl);
  if (slug === "heat-and-security") return plain(H, H.ALL());
  if (slug === "heat-health-risks") return plain(R, R.ALL_LAN());
  if (slug === "cooling-investment-india") return plain(R, R.ALL_COOL());
  if (slug === "heat-economic-risk") return plain(R, R.ALL_ECON());
  if (slug === "rising-heat-rising-risk") return plain(R, R.ALL_ESC());
  if (slug === "a-livable-future") return [...plain(W, W.FINDINGS, c => `${c.fig}: ${c.label}. ${c.limit}`), ...plain(W, [...W.DONE, ...W.SCHEMES, ...W.MARKET])];
  if (slug === "heat-risk-assessment") return [...plain(W, W.PROCESS), ...plain(W, W.QUESTIONS, c => `${c.aspect}: ${c.q}`)];
  throw new Error(`lens tools: no lines known for /${slug}/`);
}
// the checked source a line rests on, as a label and an address
function source(c) {
  const sid = [].concat(c.src).find(s => G.found(s, c.terms)); const g = sid && G.get(sid);
  return g && g.url ? { url: g.url, label: `${g.publisher || g.title}${g.year ? `, ${g.year}` : ""}` } : null;
}
// the items of a tool, each joined to its checked line; held items are listed apart
function resolve(t, slug) {
  const P = pool(slug), items = [], held = [];
  for (const x of t.items) {
    let m = P.filter(l => l.text.includes(x.b));
    // a line and the primary-text line written to replace it may share words: keep the one the gate keeps
    if (m.length > 1) m = m.filter(l => !m.some(o => o !== l && ((o.c.over && o.c.over === l.c.key && o.shown) || (l.c.over && l.c.over === o.c.key && !l.shown))));
    if (m.length !== 1) throw new Error(`lens tools: /${slug}/#${t.id}: "${x.b}" is found in ${m.length} lines, not one; quote words that only one line holds`);
    let l = m[0];
    if (!l.shown && l.c.key) l = P.find(o => o.shown && o.c.over === l.c.key) || l;
    if (!l.shown) { held.push(x.b); continue; }
    items.push({ g: x.g, t: x.t, q: x.q, go: x.go, basis: { text: l.text, src: source(l.c) } });
  }
  return { items, held };
}

const esc = s => String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
function section(t, items) {
  const W = T.words(t), opt = (list, ph) => `${ph ? `<option value="">${esc(ph)}</option>` : ""}${list.map(([v, x]) => `<option value="${esc(v)}">${esc(x)}</option>`).join("")}`;
  const data = JSON.stringify({ id: t.id, h: t.h, dims: t.dims, groups: t.groups, more: t.more || [], items, note: t.note,
    words: { label: W.label, why: W.why, seen: W.seen, go: W.go, print: W.print, copy: W.copy, link: W.link, copied: W.copied, linked: W.linked, how: W.how, noteLabel: W.noteLabel, empty: t.empty } }).replace(/</g, "\\u003c");
  return `<!--lt--><section class="br-s lt-tool" id="${t.id}"><h2>${esc(t.h)}</h2>
      <p class="br-lede">${esc(t.lede)}</p>
      <p class="sol-note" data-lt-nojs>${esc(t.nojs)}</p>
      <div data-lt hidden><form class="wl-form" action="#${t.id}">
        ${t.dims.map(d => `<label>${esc(d.label)}<select name="${esc(d.name)}">${opt(d.opts, d.ph)}</select></label>`).join("\n        ")}
      </form><div data-lt-out aria-live="polite"></div></div>
      <script>window.LTOOL=${data};</script></section><!--/lt-->`;
}

const LINK = /<!--ltl-->[\s\S]*?<!--\/ltl-->/g, BLOCK = /<!--lt-->[\s\S]*?<!--\/lt-->\s*/g, HEADB = /<!--lth-->[\s\S]*?<!--\/lth-->/g;
function exists(u) { const p = u.split("#")[0].split("?")[0].replace(/^\/|\/$/g, ""); return !p || fs.existsSync(path.join(ROOT, p, "index.html")); }

module.exports = function build({ V } = {}) {
  V = V || (fs.readFileSync(path.join(ROOT, "index.html"), "utf8").match(/styles\.css\?v=(\d+)/) || [, "1"])[1];
  fs.mkdirSync(path.join(ROOT, "lens-tool"), { recursive: true });
  fs.writeFileSync(path.join(ROOT, "lens-tool", "lens-tool.css"), require("./build-esg-workplace.js").APPLIES_CSS + LT_CSS);
  const head = `<!--lth--><link rel="stylesheet" href="/lens-tool/lens-tool.css?v=${V}"><script src="/lens-tool/lens-tool-core.js?v=${V}" defer></script><script src="/lens-tool/lens-tool.js?v=${V}" defer></script><!--/lth-->`;
  const out = [];
  for (const t of T.TOOLS) for (const slug of T.pagesOf(t)) {
    const file = path.join(ROOT, slug, "index.html");
    if (!fs.existsSync(file)) throw new Error(`lens tools: /${slug}/ is not written yet`);
    const r = resolve(t, slug);
    for (const x of r.items) for (const [u] of x.go) if (!exists(u)) throw new Error(`lens tools: /${slug}/#${t.id} links to ${u}, which does not exist`);
    for (const [u] of t.more || []) if (!exists(u)) throw new Error(`lens tools: /${slug}/#${t.id} links to ${u}, which does not exist`);
    let h = fs.readFileSync(file, "utf8").replace(BLOCK, "").replace(LINK, "").replace(HEADB, "");
    const nav = h.indexOf('aria-label="On this page"');
    // the contents list: the shared pill row (<ul class="sol-bar">) or a template's "On this page" (<ol class="cs-toc__l">)
    if (nav > 0) { const m = /<ul class="sol-bar">|<ol class="cs-toc__l">/.exec(h.slice(nav)); if (m) { const at = nav + m.index + m[0].length; h = h.slice(0, at) + `<!--ltl--><li><a href="#${t.id}">${esc(t.h)}</a></li><!--/ltl-->` + h.slice(at); } }
    const from = nav > 0 ? h.indexOf("</nav>", nav) : h.indexOf("</header>");
    const at = h.indexOf('<section class="br-s"', from);
    if (from < 0 || at < 0) throw new Error(`lens tools: no place for the tool on /${slug}/`);
    h = h.slice(0, at) + section(t, r.items) + "\n    " + h.slice(at);
    h = h.replace("</head>", head + "</head>");
    fs.writeFileSync(file, h);
    out.push({ slug, id: t.id, items: r.items.length, held: r.held });
    console.log(`  /${slug}/#${t.id}: ${r.items.length} of ${t.items.length} items${r.held.length ? `; held until their line is checked: ${r.held.join(" | ")}` : ""}`);
  }
  return out;
};
// the tools as text for llms-full.txt, page by page (the same words and the same resolved items as the pages)
module.exports.md = function (site) {
  return T.TOOLS.flatMap(t => T.pagesOf(t).slice(0, 1).map(slug => T.md(slug, resolve(t, slug).items, site))).join("\n\n");
};
module.exports.resolve = resolve;
module.exports.pool = pool;

// the result's own shapes, beside the shared tool styles (APPLIES_CSS); print keeps the result only
const LT_CSS = `.lt-group+.lt-group{margin-top:var(--s-4)}
.lt-seen{margin:0}.lt-go{margin-top:4px}
@media print{html.lt-print body *:not(:has(.lt-res)):not(.lt-res):not(.lt-res *){display:none!important}html.lt-print .lt-res{border:0;padding:0}}
`;
