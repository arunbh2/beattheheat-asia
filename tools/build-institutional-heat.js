// Common Shade: institutional heat research (batch data/inbox/2026-12-institutional-heat), read into pages already built.
//   lines()        every line in tools/institutional-heat-text.js with shown = found(source, terms); EXTRA lines from
//                  earlier batches carry their own source and qualification
//   institutions() the institutional records, each shown with its class only when its terms were found
//   documents()    for /sources/ (#institutional-heat): the four ADB documents, the references they print whose sources
//                  passed (each naming the document that prints it), and the institutional records that passed
//   plan()         writes the "Check a heat investment" data, the note section and the script between <!--ihr--> markers in
//                  plan/index.html
//   card()         writes what ADB's project document sets out (targets labelled as targets) on the money page card for
//                  prog-adb-heat-ta, between <!--ihr-card--> markers
//   openData()     data/static/institutional-heat.json
//   md(SITE)       the llms-full.txt section, from the same words
// Nothing here is typed as a count; nothing is summed, converted or ranked. A second run changes nothing.
"use strict";
const fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, ".."), G = require("./source-gate.js"), T = require("./institutional-heat-text.js");
const BATCH = "2026-12-institutional-heat";
const esc = s => String(s == null ? "" : s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const SITE = require("./site-origin.js").SITE;

function extraLines() {
  const out = [];
  for (const e of T.EXTRA) {
    const C = require(path.join(ROOT, e.from)), l = C.LINES.find(x => x.key === e.k);
    if (!l) throw new Error(`institutional heat: ${e.k} is not in ${e.from}`);
    const s = C.SOURCE;
    out.push({ k: e.k, doc: "", s: C.ID, t: l.terms, text: l.text, label: "", qual: e.qual, src: { title: s.title, publisher: s.publisher, year: s.year, url: s.url } });
  }
  return out;
}
function lines() {
  return T.LINES.map(l => { const d = T.DOCS[l.doc]; return Object.assign({}, l, { qual: d.what, src: { title: d.title, publisher: d.publisher, year: d.year, url: d.url } }); })
    .concat(extraLines()).map(l => Object.assign(l, { shown: G.found(l.s, l.t) }));
}
function institutions() {
  return T.INSTITUTIONS.map(x => { const g = G.get(x.s) || {}; return Object.assign({}, x, { url: g.url || "", title: g.title || "", publisher: g.publisher || "", year: g.year || "", shown: G.found(x.s, x.t) }); });
}
const docShown = d => { const r = G.get(T.DOCS[d].id); return !!(r && r.opened); };

// ---- /sources/ ----
function documents() {
  const out = [], seen = new Set(), push = x => { if (!x.url || seen.has(x.url)) return; seen.add(x.url); out.push(x); };
  for (const d of ["ta", "t57", "wp", "bh"]) if (docShown(d)) { const x = T.DOCS[d]; push({ url: x.url, title: x.title, meta: [x.publisher, x.year, x.kind].join(" · "), where: "Plan a response", note: x.what }); }
  const dir = path.join(ROOT, "research", "2026-12", "institutional-heat");
  for (const [d, f] of [["ta", "refs-ta.json"], ["wp", "refs-wp.json"], ["bh", "refs-bh.json"]]) {
    const refs = JSON.parse(fs.readFileSync(path.join(dir, f), "utf8"));
    for (const r of refs) { const id = r.staged || ""; if (!id || !G.passed(id)) continue; const g = G.get(id);
      push({ url: g.url, title: r.title || g.title, meta: [r.author && r.author.length < 80 ? r.author : "", r.year_label || r.year, `in the reference list of ${T.DOCS[d].short}`].filter(Boolean).join(" · "), where: "" }); }
  }
  for (const x of institutions()) if (x.shown) push({ url: x.url, title: x.title, meta: [x.inst, x.year, T.CLASS[x.cls]].join(" · "), where: "" });
  return out;
}

// ---- Plan a response ----
function planData() {
  const L = lines().filter(l => l.shown), by = Object.fromEntries(L.map(l => [l.k, l]));
  const keep = ks => ks.filter(k => by[k]);
  const I = T.INVEST;
  const sec = x => Object.assign({}, x, { lines: keep(x.lines) });
  return { v: 1, words: { h: I.h, open: I.open, lede: I.lede, keepHint: I.keepHint, sectorH: I.sectorH, preview: I.preview, add: I.add, noteH: I.noteH, noteLede: I.noteLede, targets: I.targets, priv: I.priv },
    chain: sec(I.chain), design: sec(I.design), hold: sec(I.hold),
    sectors: I.sectors.map(([id, name, q, ks]) => ({ id, name, q, lines: keep(ks) })),
    lines: Object.fromEntries(Object.entries(by).map(([k, l]) => [k, { text: l.text, label: l.label, qual: l.qual, title: l.src.title, publisher: l.src.publisher, year: l.src.year, url: l.src.url }])) };
}
const between = (html, a, b, inner) => { const i = html.indexOf(a), j = html.indexOf(b); if (i < 0 || j < i) throw new Error(`institutional heat: markers ${a} not found`); return html.slice(0, i + a.length) + inner + html.slice(j); };
function plan(V) {
  const f = path.join(ROOT, "plan", "index.html"); let h = fs.readFileSync(f, "utf8");
  const json = JSON.stringify(planData()).replace(/</g, "\\u003c");
  const inner = `<section class="cp-brief" id="invest-note" aria-labelledby="ic-note-h" tabindex="-1" hidden></section><script type="application/json" id="cs-invest">${json}</script><script src="/plan/invest-check.js?v=${V}" defer></script>`;
  if (!h.includes("<!--ihr-->")) h = h.replace(`<section class="cp-brief" id="funding-note"`, `<!--ihr--><!--/ihr-->\n        <section class="cp-brief" id="funding-note"`);
  fs.writeFileSync(f, between(h, "<!--ihr-->", "<!--/ihr-->", inner));
}

// ---- the money page card for ADB's heat technical assistance ----
function card() {
  const f = path.join(ROOT, "heat-economy", "money", "index.html"); if (!fs.existsSync(f)) return;
  let h = fs.readFileSync(f, "utf8"); const at = h.indexOf('id="fund-prog-adb-heat-ta"'); if (at < 0) return;
  const L = lines().filter(l => l.shown && l.doc === "ta"), pick = ["ta-what", "ta-period", "ta-targets", "ta-outcome"].map(k => L.find(l => l.k === k)).filter(Boolean);
  const t57 = lines().find(l => l.k === "t57-what" && l.shown);
  const inner = pick.length ? `<div class="sol-f"><h4>What the project document sets out</h4><ul class="sol-ul">${pick.map(l => `<li>${l.label ? `<strong>${esc(l.label)}.</strong> ` : ""}${esc(l.text)}</li>`).join("")}${t57 ? `<li>${esc(t57.text)} It is a separate project, not part of this one.</li>` : ""}</ul><p class="fo-sub">${esc(T.INVEST.targets)} This is technical assistance carried out through ADB's own operations, not an open call. Source: <a href="${esc(T.DOCS.ta.url)}" target="_blank" rel="noopener">${esc(T.DOCS.ta.short)}<span class="visually-hidden"> (opens in a new tab)</span></a>.</p></div>` : "";
  const src = h.indexOf('class="fo-src"', at), end = h.indexOf("</details>", src > at ? src : at), seg = h.slice(at, end);   // the card's own close: inner folds (equity reach) close earlier
  let next;
  if (seg.includes("<!--ihr-card-->")) next = seg.replace(/<!--ihr-card-->[\s\S]*?<!--\/ihr-card-->/, `<!--ihr-card-->${inner}<!--/ihr-card-->`);
  else next = seg.replace('<p class="sol-go">', `<!--ihr-card-->${inner}<!--/ihr-card-->\n        <p class="sol-go">`);
  fs.writeFileSync(f, h.slice(0, at) + next + h.slice(end));
}

// ---- open data ----
function openData() {
  const W = JSON.parse(fs.readFileSync(path.join(ROOT, "research", "2026-12", "institutional-heat", "works.json"), "utf8"));
  const body = { _meta: { name: "Common Shade: three ADB documents on extreme heat and five institutions' heat work, read for action", licence: "CC BY 4.0 for this index; each document remains with its publisher", source: `${SITE}/sources/#institutional-heat`,
      check: "A line or record is included only when the source opened and every term it rests on was found by Common Shade's source check. Targets are labelled as targets; money stays in its own currency and is never added up, converted or ranked.", classes: T.CLASS },
    documents: ["ta", "t57", "wp", "bh"].map(d => { const x = T.DOCS[d]; return { id: x.id, title: x.title, publisher: x.publisher, year: x.year, url: x.url, page: x.page, kind: x.kind, licence: x.licence, what: x.what, opened: docShown(d) }; }),
    lines: lines().filter(l => l.shown && l.doc).map(l => ({ key: l.k, document: T.DOCS[l.doc].id, label: l.label || null, text: l.text, terms_found: l.t })),
    institutions: institutions().filter(x => x.shown).map(x => ({ institution: x.inst, key: x.k, class: x.cls, class_label: T.CLASS[x.cls], text: x.text, source: { title: x.title, publisher: x.publisher, year: x.year, url: x.url }, stage: x.stage || null })),
    references: { totals: W.totals, about: "Canonical works across the three printed reference lists; research/2026-12/institutional-heat/works.json holds every row." } };
  fs.writeFileSync(path.join(ROOT, "data", "static", "institutional-heat.json"), JSON.stringify(body, null, 1) + "\n");
}

// ---- llms-full.txt ----
function md(site) {
  const L = lines().filter(l => l.shown && l.doc), I = institutions().filter(x => x.shown), out = ["## Three ADB documents on extreme heat, and five institutions' heat work", "",
    "Read into Plan a response (the optional \"Check a heat investment\" on an action), the money page and Sources and references. " + T.INVEST.targets + " Money stays in its own currency and is never added up, converted or ranked.", ""];
  for (const d of ["ta", "t57", "wp", "bh"]) { const ls = L.filter(l => l.doc === d); if (!ls.length) continue; const x = T.DOCS[d];
    out.push(`### ${x.title} (${x.publisher}, ${x.year})`, "", x.what, "", ...ls.map(l => `- ${l.label ? l.label + ": " : ""}${l.text}`), "", `Source: ${x.url}`, ""); }
  if (I.length) { out.push("### Institutions' heat work, by class", "", ...Object.entries(T.CLASS).map(([k, v]) => `- ${k}: ${v}`), "");
    I.forEach(x => out.push(`- ${x.inst} (class ${x.cls}): ${x.text} Source: ${x.title}, ${x.url}`)); out.push(""); }
  const I2 = T.INVEST; out.push(`### ${I2.h} (Plan a response)`, "", `${I2.open} ${I2.lede}`, "", `1. ${I2.chain.h} ${I2.chain.hint} Steps: ${I2.chain.steps.map(s => s[1]).join("; ")}.`, `2. ${I2.design.h} ${I2.design.hint}`, `3. ${I2.hold.h} ${I2.hold.hint}`, "",
    `${I2.sectorH}:`, ...I2.sectors.map(s => `- ${s[1]}: ${s[2]}`), "", `Open in the plan: ${site}/plan/`, "");
  return out.join("\n");
}

function build() { const V = (fs.readFileSync(path.join(ROOT, "index.html"), "utf8").match(/styles\.css\?v=(\d+)/) || [, "1"])[1]; plan(V); card(); openData(); }
module.exports = { lines, institutions, documents, planData, plan, card, openData, md, build, BATCH };
