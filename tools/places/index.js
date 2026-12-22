#!/usr/bin/env node
// Common Shade: puts the place drawings on their pages. art.js draws them, words.js says where each stands and what it
// shows. This runs near the end of the build, once every page exists: it writes images/places/<id>.svg and sets one
// figure in each page's opening between <!--pl--> markers, so a second run changes nothing.
//   node tools/places/index.js           write the drawings and place them
//   also systemsMap() and pathOn(): the quiet systems map and one cycle drawn over it, for the hubs and /loops/
"use strict";
const fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, "..", ".."), { A, W, H } = require("./art.js"), WORDS = require("./words.js");
const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
const save = (f, s) => { const p = path.join(ROOT, f); fs.mkdirSync(path.dirname(p), { recursive: true }); if (!fs.existsSync(p) || fs.readFileSync(p, "utf8") !== s) fs.writeFileSync(p, s); };

const figure = (src, alt, line, cls = "", w = W, h = H) => `<figure class="pl${cls}"><img src="${src}" width="${w}" height="${h}" alt="${esc(alt)}" decoding="async"><figcaption>${line ? esc(line) + " " : ""}<span>Illustrative drawing.</span></figcaption></figure>`;
const src = id => id.startsWith("/") ? id : `/images/places/${id}.svg`;
const size = id => { if (!id.startsWith("/")) return [W, H]; const b = fs.readFileSync(path.join(ROOT, id), "utf8").match(/viewBox="[\d.-]+ [\d.-]+ ([\d.]+) ([\d.]+)"/); return [Math.round(b[1]), Math.round(b[2])]; };

// ---- the systems map, from the map's own positions (tools/home-map/geometry.json) ----
const VB = "-1345 -1345 2690 2690", G = require("../home-map/geometry.json"), EDGE = new Map(G.edges.map(e => [e[0], e[2]]));
const D = k => JSON.parse(fs.readFileSync(path.join(ROOT, "data", "core", `${k}.json`), "utf8"));
const COLOR = Object.fromEntries(D("SYSTEMS").map(s => [s.id, s.color])), SYS_OF = Object.fromEntries(D("CONSEQUENCES").map(c => [c.id, c.sys]));
const tight = d => d.replace(/ ([QLAZ])/g, "$1").replace(/ (?=-)/g, "");
function systemsMap() {
  const slices = G.slices.map(([id, d]) => `<path d="${tight(d)}" fill="${COLOR[id]}"/>`).join("");
  const dots = Object.entries(G.nodes).filter(([id]) => id !== "heat").map(([id, n]) => `<circle cx="${Math.round(n.x)}" cy="${Math.round(n.y)}" r="${Math.max(17, Math.round(n.r * .8))}" fill="${COLOR[SYS_OF[id]] || COLOR[id] || "#5E6570"}"/>`).join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${VB}"><g fill-opacity=".15" stroke="#FAF7F2" stroke-width="10">${slices}</g><path d="${G.edges.map(e => tight(e[2])).join("")}" fill="none" stroke="#16202B" stroke-width="4" stroke-opacity=".14"/><g stroke="#FAF7F2" stroke-width="6">${dots}</g><circle r="150" fill="#16202B"/></svg>`;
}
// one cycle over that map: its links and stops in orange, the first stop ringed. The words beside it say the same in text
function pathOn(ids) {
  const seg = ids.map((a, i) => [a, ids[(i + 1) % ids.length]]).map(([a, b]) => { const d = EDGE.get(`${a}>${b}`) || EDGE.get(`${b}>${a}`); if (!d) throw new Error(`tools/places: ${a} to ${b} is not a link on the map. Run node tools/home-map/render.js if the map changed.`); return tight(d); }).join("");
  const stops = ids.map((id, i) => { const n = G.nodes[id]; return id === "heat" ? `<circle r="162" fill="#F26430"/>` : `<circle cx="${Math.round(n.x)}" cy="${Math.round(n.y)}" r="${i ? 58 : 70}" fill="${i ? "#F26430" : "#FAF7F2"}"/>`; }).join("");
  return `<div class="mm"><img src="/images/places/systems-map.svg" width="260" height="260" alt="" loading="lazy" decoding="async"><svg viewBox="${VB}" aria-hidden="true" focusable="false"><path d="${seg}" fill="none" stroke="#F26430" stroke-width="30" stroke-linecap="round"/><g stroke="#16202B" stroke-width="18">${stops}</g></svg></div>`;
}

function run() {
  Object.keys(A).forEach(id => save(`images/places/${id}.svg`, A[id]()));
  save("images/places/systems-map.svg", systemsMap());
  let n = 0; const miss = [];
  for (const [id, page, alt, line] of WORDS) {
    const f = `${page}/index.html`, p = path.join(ROOT, f); if (!fs.existsSync(p)) { miss.push(`/${page}/ is not built`); continue; }
    const s = fs.readFileSync(p, "utf8"), fig = `<!--pl-->${figure(src(id), alt, line, "", ...size(id))}<!--/pl-->`;
    let t = s;
    if (/<!--pl-->/.test(s)) t = s.replace(/<!--pl-->[\s\S]*?<!--\/pl-->/, () => fig);
    else if (/<header class="pg-hero"><div class="container">/.test(s)) t = s.replace(/<header class="pg-hero"><div class="container">([\s\S]*?)<\/div>(\s*)<\/header>/, (m, body, sp) => `<header class="pg-hero pg-hero--art"><div class="container"><div class="pl-t">${body}</div>${fig}</div>${sp}</header>`);
    else if (/<(?:div|aside|nav) class="cs-open__side"[^>]*>/.test(s)) t = s.replace(/<(?:div|aside|nav) class="cs-open__side"[^>]*>/, m => m + fig);
    else if (/<header class="br-head">/.test(s)) t = s.replace(/(<header class="br-head">[\s\S]*?)(<p class="pg-lede"[\s\S]*?)(<\/header>)/, (m, a, b, c) => `${a}<div class="pl-row"><div class="pl-t">${b}</div>${fig}</div>${c}`);
    else t = s.replace(/(<h1[\s\S]*?<\/h1>(?:<!--csn-->[\s\S]*?<!--\/csn-->)?\s*)(<p[\s\S]*?<\/p>)/, (m, a, b) => `${a}<div class="pl-row"><div class="pl-t">${b}</div>${fig}</div>`);
    if (!t.includes(fig)) { miss.push(`/${page}/ has no opening the drawing can stand in`); continue; }
    if (t !== s) fs.writeFileSync(p, t); n++;
  }
  if (miss.length) throw new Error("tools/places: " + miss.join("; "));
  console.log(`place drawings: ${Object.keys(A).length} drawn, ${n} pages carry one`);
}
module.exports = { run, figure, pathOn, systemsMap, src };
if (require.main === module) run();
