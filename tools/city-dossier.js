// The city dossier's last pass (December 2026, the owner's request): once every builder has added its block to a city
// page (the context injections at the end of tools/build-static.js, the menu, the short films), this
//  - gives each block after the hero a short label for the rail ("On this page"), listing only sections that exist
//  - moves "What's still missing here" (written by the city loop) below every other block
//  - shortens the citation links inside "Source:" lines to the publisher, keeping the full label as the link's title,
//    and lists every source and credit on the page in full at the end ("Sources & data credits")
//  - opens the rail and the reading column around it.
// Pages without the <!--dz-start--> marker are left alone. Safe to run again: everything it adds sits between markers.
"use strict";
const fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, "..");
const esc = s => String(s == null ? "" : s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const text = h => String(h).replace(/<span class="visually-hidden">[\s\S]*?<\/span>/g, "").replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();
const unesc = s => s.replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#39;|&#x27;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">");

// short rail labels: the blocks with their own id, then the context blocks by their label
const BY_ID = { "atlas-district": "District atlas", "el-nino": "El Niño", news: "In the news", "water-pulse": "Water", "open-map": "Open map", "land-water": "Water and shade", "field-check": "Field check" };
const BY_LABEL = [[/^Where heat's costs land/, "Costs here"], [/^Businesses offering/, "Businesses"], [/^Where the food comes from/, "Food"],
  [/^Read on the newest pages/, "Newest pages"], [/^Company giving/, "Company giving"], [/^Find a heat tool/, "Heat tools"],
  [/^Organisations working/, "Organisations"], [/^What is moving|moving here/i, "Moving here"], [/opportunit/i, "Opportunities"],
  [/practices/i, "Local practices"], [/^Background figures/, "Open data"]];
const label = l => { for (const [re, t] of BY_LABEL) if (re.test(l)) return t; return l.length > 22 ? l.slice(0, 20).replace(/\s+\S*$/, "") + "…" : l; };

const host = u => { try { return new URL(u).hostname.replace(/^www\./, ""); } catch (e) { return u; } };
const short = (full, url) => { const i = full.indexOf(": "); const pub = i > 2 && i <= 48 ? full.slice(0, i) : ""; return pub || host(url); };

// each <span class="src">...</span>, matched to its own closing tag, rewritten by f
function spans(h, f) {
  let out = "", i = 0; const open = '<span class="src">';
  for (;;) {
    const j = h.indexOf(open, i); if (j < 0) return out + h.slice(i);
    let k = j + open.length, depth = 1; const re = /<span\b|<\/span>/g; re.lastIndex = k; let m;
    while (depth && (m = re.exec(h))) depth += m[0] === "</span>" ? -1 : 1;
    if (!m) return out + h.slice(i);
    out += h.slice(i, j) + open + f(h.slice(k, m.index)) + "</span>"; i = m.index + 7;
  }
}

function one(file) {
  let s = fs.readFileSync(file, "utf8");
  if (!s.includes("<!--dz-start-->")) return false;
  s = s.replace(/<!--dz-rail-->[\s\S]*?<!--\/dz-rail-->/g, "").replace(/<!--dz-end-->[\s\S]*?<!--\/dz-end-->/g, "").replace(/<!--dz-srcs-->[\s\S]*?<!--\/dz-srcs-->/g, "");
  const a = s.indexOf("<!--dz-start-->") + "<!--dz-start-->".length, b = s.indexOf("</main>", a);
  if (b < 0) return false;
  let r = s.slice(a, b);

  // the gaps card goes last
  const g = r.match(/<!--dz-gaps-->[\s\S]*?<!--\/dz-gaps-->/);
  if (g) r = r.replace(g[0], "").replace(/\s*$/, "") + "\n  " + g[0];

  // labels for the blocks other builders wrote
  r = r.replace(/<section\b([^>]*)>/g, (m, at) => {
    if (/data-dz=/.test(at)) return m;
    const id = (at.match(/\bid="([^"]+)"/) || [])[1];
    if (id && BY_ID[id]) return `<section${at} data-dz="${BY_ID[id]}">`;
    if (/class="container hub/.test(at)) {
      const al = (at.match(/aria-label="([^"]+)"/) || [])[1], lb = (at.match(/aria-labelledby="([^"]+)"/) || [])[1];
      const nid = id || (lb && !al ? lb.replace(/-h$/, "") : "") || "ctx-" + (al || "block").toLowerCase().replace(/&#39;|'/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 32);
      return `<section${at.replace(/class="container hub/, 'class="container hub dz-sec')}${id ? "" : ` id="${nid}"`} data-dz="${esc(label(unesc(al || "")))}">`;
    }
    return m;
  });
  // a labelled-by context block takes its heading's words
  r = r.replace(/data-dz="">([\s\S]{0,400}?<h2[^>]*>)([\s\S]*?)<\/h2>/g, (m, pre, h) => `data-dz="${esc(label(unesc(text(h))))}">${pre}${h}</h2>`);

  // every source and credit, in full, then the short labels inside "Source:" lines
  const seen = new Map();
  // a link already shortened on an earlier run keeps its full label in its title, so a second run lists the same words
  r.replace(/<a\b([^>]*)>([\s\S]*?)<\/a>/g, (m, at, t) => { const u = (at.match(/href="(https?:\/\/[^"]+)"/) || [])[1]; if (!u) return m;
    const ti = (at.match(/title="([^"]*)"/) || [])[1], k = unesc(u), l = ti ? unesc(ti) : text(t); if (l && !/^(wa\.me|api\.whatsapp)/.test(host(k)) && !seen.has(k)) seen.set(k, l); return m; });
  const cite = inner => { const used = {}; return inner.replace(/<a\b([^>]*href="(https?:\/\/[^"]+)"[^>]*)>([\s\S]*?)<\/a>/g, (x, at, u, t) => {
    const full = text(t), keep = (t.match(/<span class="visually-hidden">[\s\S]*?<\/span>/) || [""])[0], sh = short(full, unesc(u));
    if (sh === full || /title=/.test(at)) return x;
    used[sh] = (used[sh] || 0) + 1;   // the same publisher twice in one line: numbered, so each link reads apart
    return `<a${at} title="${esc(full)}">${esc(sh)}${used[sh] > 1 ? ` (${used[sh]})` : ""}${keep}</a>`; }); };
  r = spans(r, cite);
  const list = [...seen].map(([u, l]) => `<li><a href="${esc(u)}" rel="noopener" target="_blank">${esc(l)}<span class="visually-hidden"> (opens in a new tab)</span></a> <span class="dz-srcs__h">${esc(host(u))}</span></li>`).join("");
  const srcs = `<!--dz-srcs--><section class="dz-sec dz-srcs" id="dz-sources" data-dz="Sources"><h2>Sources &amp; data credits</h2><p>Each source and data credit linked on this page, with its full title. Inline citations name the publisher only.</p><details><summary>Show every source and credit</summary><ol>${list}</ol></details><p class="meta">Text and data © Common Shade contributors, CC BY 4.0; linked sources and data remain their owners'. <a href="/sources/">Every source Common Shade cites</a> · <a href="/cite/">How to cite this page</a></p></section><!--/dz-srcs-->`;

  // the rail: today's heat in the hero, then each labelled block in order
  const items = [];
  if (s.slice(0, a).includes('id="heat-today"')) items.push(["heat-today", "Today's heat"]);
  (r + srcs).replace(/<(section|h2)\b([^>]*)>/g, (m, tag, at) => { const id = (at.match(/\bid="([^"]+)"/) || [])[1], l = (at.match(/data-dz="([^"]*)"/) || [])[1]; if (id && l) items.push([id, l]); return m; });
  const rail = `<!--dz-rail--><div class="dz-body"><details class="dz-toc" id="dz-toc"><summary class="dz-rail__h">On this page</summary><nav class="dz-rail" aria-label="On this page"><ol>${items.map(([id, l]) => `<li><a href="#${id}">${l}</a></li>`).join("")}</ol></nav></details><script>${require("./toc-js.js")}</script><div class="dz-col"><!--/dz-rail-->`;
  s = s.slice(0, a) + rail + r + "\n  " + srcs + "<!--dz-end--></div></div><!--/dz-end-->\n  " + s.slice(b);
  fs.writeFileSync(file, s);
  return true;
}

function run() {
  const dir = path.join(ROOT, "cities"); let n = 0;
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) if (e.isDirectory()) { const f = path.join(dir, e.name, "index.html"); if (fs.existsSync(f) && one(f)) n++; }
  console.log("city dossiers:", n, "pages");
  return n;
}
module.exports = run;
if (require.main === module) run();
