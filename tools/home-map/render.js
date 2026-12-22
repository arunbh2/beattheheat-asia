#!/usr/bin/env node
// Common Shade: the homepage map's geometry, read from the real interactive map on /story/ (never a redrawing).
// It records where the interactive map puts every system, consequence, break point and link, and the widths of the
// letters used for its labels. tools/home-map/draw.js draws the homepage's picture from this file at build time, so the
// homepage shows the same map without loading data.js, script.js or a chart library. tools/check-home.js fails, naming
// this script, when the map's data has changed since the capture (a new consequence, cycle or break point).
//   python3 -m http.server 8765 &   then   node tools/home-map/render.js [http://localhost:8765/]
"use strict";
const { chromium } = require(process.env.PW || "playwright");
const fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, "..", ".."), BASE = (process.argv[2] || "http://localhost:8765/").replace(/\/?$/, "/");
const OUT = path.join(__dirname, "geometry.json");

(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1440, height: 1000 }, deviceScaleFactor: 1 });
  // no live data on the map: weather, counters and news stay out of the capture
  await p.route(/^https?:\/\/(?!localhost|127\.0\.0\.1)/, r => r.abort());
  await p.goto(BASE + "story/", { waitUntil: "load" });
  await (await p.$("#map-stage")).scrollIntoViewIfNeeded(); await p.waitForTimeout(3000);   // let the map settle
  const g = await p.evaluate(() => {
    const w = document.getElementById("web"), at = e => (e.getAttribute("transform") || "").match(/-?[\d.]+/g).map(Number), r0 = Math.round;
    const nodes = {}, levers = {}, edges = [];
    w.querySelectorAll("g.nodes g.node").forEach(n => { const [x, y] = at(n), c = n.querySelector(".node__dot,.hub__disc");
      nodes[n.dataset.id] = { x: r0(x), y: r0(y), r: r0(c ? +c.getAttribute("r") : 0), k: n.classList.contains("node--hub") ? "hub" : n.classList.contains("node--domain") ? "domain" : "leaf" }; });
    w.querySelectorAll("g.lever").forEach(n => { levers[n.dataset.lever] = ["--x", "--y"].map(v => r0(parseFloat(n.style.getPropertyValue(v)))); });
    w.querySelectorAll("path.edge").forEach(e => edges.push([e.dataset.id, e.getAttribute("class").replace(/.*edge--(\w+).*/, "$1"), e.getAttribute("d").replace(/-?\d+\.\d+/g, m => r0(+m))]));
    const slices = [...w.querySelectorAll("path.slice")].map(s => [s.dataset.sys, s.getAttribute("d").replace(/-?\d+\.\d+/g, m => r0(+m))]);
    const c = document.createElement("canvas").getContext("2d"), widths = {};
    for (const wt of [500, 700]) { c.font = wt + " 100px 'Hanken Grotesk'"; widths[wt] = {}; for (let i = 32; i < 127; i++) widths[wt][String.fromCharCode(i)] = r0(c.measureText(String.fromCharCode(i)).width); }
    return { nodes, levers, slices, edges, widths };
  });
  await b.close();
  const row = o => Object.entries(o).map(([k, v]) => `  ${JSON.stringify(k)}: ${JSON.stringify(v)}`).join(",\n");
  const list = a => a.map(x => "  " + JSON.stringify(x)).join(",\n");
  fs.writeFileSync(OUT, `{\n"captured": "${new Date().toISOString().slice(0, 10)}",\n"nodes": {\n${row(g.nodes)}\n},\n"levers": {\n${row(g.levers)}\n},\n"slices": [\n${list(g.slices)}\n],\n"edges": [\n${list(g.edges)}\n],\n"widths": {\n${row(g.widths)}\n}\n}\n`);
  console.log(`wrote ${path.relative(ROOT, OUT)}: ${Object.keys(g.nodes).length} dots, ${Object.keys(g.levers).length} break points, ${g.edges.length} links`);
})();
