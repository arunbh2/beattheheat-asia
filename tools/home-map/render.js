#!/usr/bin/env node
// Common Shade: the homepage's map, captured from the real interactive map on /story/ (never a redrawing).
// The homepage shows the map at rest as a light, static figure that arrives with the page: the same wedges, dots,
// links, cycles, break points and labels, with every dot a link into the interactive map at /story/. Computed styles
// are written into a few shared classes, so the figure keeps the map's look without loading styles.css rules, data.js
// or script.js. Writes tools/home-map/map.svg, which tools/build-home.js inlines. tools/check-home.js fails, naming
// this script, when the map's data has changed since the capture (a new consequence, cycle or break point).
//   python3 -m http.server 8765 &   then   node tools/home-map/render.js [http://localhost:8765/]
"use strict";
const { chromium } = require(process.env.PW || "playwright");
const fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, "..", ".."), BASE = (process.argv[2] || "http://localhost:8765/").replace(/\/?$/, "/");
const OUT = path.join(__dirname, "map.svg");

(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1440, height: 1000 }, deviceScaleFactor: 1 });
  // no live data on the map: weather, counters and news stay out of the capture
  await p.route(/open-meteo|data\.gov\.sg|zgo\.at|githubusercontent/, r => r.abort());
  await p.goto(BASE + "story/", { waitUntil: "load" });
  const st = await p.$("#map-stage"); await st.scrollIntoViewIfNeeded(); await p.waitForTimeout(3000);   // let the map settle
  const out = await p.evaluate(() => {
    const src = document.getElementById("web");
    const PROPS = ["fill", "fill-opacity", "stroke", "stroke-width", "stroke-opacity", "stroke-dasharray", "stroke-linecap", "opacity", "font-size", "font-weight", "letter-spacing", "paint-order", "font-family"];
    const r0 = v => String(v).replace(/-?\d+\.\d+(e-?\d+)?/g, m => { const n = Math.round(+m); return n === 0 ? "0" : String(n); });
    const classes = new Map(); let k = 0;
    const cls = sig => { if (!classes.has(sig)) classes.set(sig, "m" + (k++).toString(36)); return classes.get(sig); };
    const label = n => (n.getAttribute("aria-label") || "").replace(/\.\s.*$/, "").trim();
    const walk = (el, depth) => {
      const cs = getComputedStyle(el);
      if (cs.display === "none" || cs.visibility === "hidden") return "";
      const tag = el.tagName.toLowerCase();
      if (tag === "title" || tag === "desc") return "";
      if (tag === "defs") return el.outerHTML.replace(/\s(class|style)="[^"]*"/g, "");
      if (tag === "tspan") return `<tspan${["x", "y", "dy"].filter(a => el.hasAttribute(a)).map(a => ` ${a}="${a === "dy" ? el.getAttribute(a) : r0(el.getAttribute(a))}"`).join("")}>${el.textContent.replace(/&/g, "&amp;").replace(/</g, "&lt;")}</tspan>`;
      const attrs = [];
      ["d", "x", "y", "r", "cx", "cy", "text-anchor", "marker-end", "marker-start"].forEach(a => { if (el.hasAttribute(a)) attrs.push(`${a}="${/^(d|x|y|r|cx|cy)$/.test(a) ? r0(el.getAttribute(a)) : el.getAttribute(a)}"`); });
      let tf = el.getAttribute("transform") || "";
      if (cs.transform && cs.transform !== "none" && !tf) { const m = cs.transform.match(/matrix\(([^)]+)\)/); if (m) { const v = m[1].split(",").map(Number); if (v[0] === 1 && v[3] === 1) tf = `translate(${v[4]} ${v[5]})`; } }
      if (tf) attrs.push(`transform="${r0(tf)}"`);
      // two kinds of words: the systems round the rim (kept at every size) and the labels of single dots (dropped on phones)
      const kind = el.classList.contains("rim-label") ? " hm-rim" : el.classList.contains("node__label") ? " hm-lb" : el.classList.contains("hub__text") ? " hm-hub" : "";
      if (tag !== "g" && tag !== "svg") attrs.push(`class="${cls(PROPS.map(pr => pr + ":" + cs.getPropertyValue(pr)).join(";"))}${kind}"`);
      const inner = tag === "text" ? [...el.childNodes].map(c => c.nodeType === 3 ? c.textContent.replace(/&/g, "&amp;").replace(/</g, "&lt;") : walk(c, depth + 1)).join("") : [...el.children].map(c => walk(c, depth + 1)).join("");
      if (tag === "g" && !attrs.length && !(el.classList.contains("node") && el.getAttribute("data-id")) && !el.classList.contains("lever")) return inner;
      // a shape with nothing inside closes itself (the HTML parser reads SVG this way), which keeps the homepage under its limit
      const open = `<${tag}${attrs.length ? " " + attrs.join(" ") : ""}`, node = inner === "" && tag !== "text" && tag !== "g" ? open + "/>" : `${open}>${inner}</${tag}>`;
      // every dot and break point is a link into the interactive map (pointer users; keyboard users have the named links and
      // the key beside it); its <title> names it, so no aria-label repeats the words. The centre opens the whole map at its
      // stage (#map-stage), the same place as the labelled button under the picture; #explore stays the chapter's own address
      if (el.classList.contains("node") && el.getAttribute("data-id")) { const id = el.getAttribute("data-id"); const t = label(el).replace(/&/g, "&amp;").replace(/</g, "&lt;"); return `<a href="/story/#${id === "heat" ? "map-stage" : id}" tabindex="-1" data-id="${id}"><title>${t}</title>${node}</a>`; }
      if (el.classList.contains("lever")) { const id = el.getAttribute("data-lever"); const t = label(el).replace(/&/g, "&amp;").replace(/</g, "&lt;"); return `<a href="/story/#break-${id}" tabindex="-1" data-lever="${id}"><title>${t}</title>${node}</a>`; }
      return node;
    };
    const body = [...src.children].map(c => walk(c, 1)).join("");
    // defaults are dropped, colours written as hex and the font set once on the figure, so the styles stay small
    const DEF = { "fill-opacity": "1", "stroke-opacity": "1", "opacity": "1", "stroke-linecap": "butt", "font-weight": "400", "font-size": "18px", "font-family": "hanken", "stroke-dasharray": "none", "paint-order": "normal", "letter-spacing": "normal" };
    const hex = v => v.replace(/rgba?\((\d+),\s*(\d+),\s*(\d+)\)/g, (m, r, g, b) => "#" + [r, g, b].map(x => (+x).toString(16).padStart(2, "0")).join(""));
    const num = v => v.replace(/(\d+\.\d{2})\d+/g, "$1");
    const css = [...classes].map(([sig, c]) => { const decl = {}; sig.split(";").forEach(d => { const i = d.indexOf(":"); decl[d.slice(0, i)] = d.slice(i + 1).trim(); });
      if (decl.stroke === "none") delete decl["stroke-width"], delete decl["stroke-opacity"], delete decl["stroke-linecap"], delete decl["stroke-dasharray"];
      return `.hm .${c}{${Object.entries(decl).filter(([pr, v]) => v && !(DEF[pr] === v || (DEF[pr] === "hanken" && /^"?Hanken/.test(v))) && !(pr === "stroke-width" && v === "1px")).map(([pr, v]) => `${pr}:${num(hex(v))}`).join(";")}}`; }).join("");
    const ids = [...src.querySelectorAll("g.node[data-id]")].map(n => n.getAttribute("data-id")).sort();
    const levers = [...src.querySelectorAll("g.lever")].map(n => n.getAttribute("data-lever")).sort();
    const edges = src.querySelectorAll("path.edge").length;
    return { body, css, ids, levers, edges };
  });
  await b.close();
  const meta = { captured: new Date().toISOString().slice(0, 10), nodes: out.ids, levers: out.levers, edges: out.edges };
  const svg = `<!--home-map ${JSON.stringify(meta)}-->\n<svg class="hm" viewBox="-1720 -1720 3440 3440" xmlns="http://www.w3.org/2000/svg"><style>.hm{font-size:18px}${out.css}</style>${out.body}</svg>\n`;
  fs.writeFileSync(OUT, svg);
  console.log(`wrote ${path.relative(ROOT, OUT)}: ${out.ids.length} dots, ${out.levers.length} break points, ${out.edges} links, ${Math.round(svg.length / 1024)} KB`);
})();
