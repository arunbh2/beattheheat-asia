#!/usr/bin/env node
// Common Shade: a local review page for the design system (Phase 2, December 2026; docs/design-system.md). Writes, to a
// temporary folder outside the site, one HTML page with the tokens read from styles.css, the type roles set in the
// site's own fonts, the template inventory from tools/page-templates.js and, when the local server answers on 8765,
// screenshots of the five reference routes at 390x844 and 1440x900. Never published; nothing leaves this machine.
//   node tools/preview-design-system.js            (start python3 -m http.server 8765 first for the screenshots)
"use strict";
const fs = require("fs"), path = require("path"), os = require("os"), http = require("http");
const ROOT = path.join(__dirname, ".."), OUT = path.join(os.tmpdir(), "common-shade-design");
const T = require("./page-templates.js");
const B = process.env.BASE || "http://localhost:8765";
const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

const css = fs.readFileSync(path.join(ROOT, "styles.css"), "utf8");
const root = (css.match(/:root\s*\{([\s\S]*?)\n\}/) || ["", ""])[1] + "\n" + [...css.matchAll(/:root\s*\{([^}]*)\}/g)].map(m => m[1]).join("\n");
const tokens = {}; for (const m of root.matchAll(/(--[\w-]+)\s*:\s*([^;]+);/g)) if (!tokens[m[1]]) tokens[m[1]] = m[2].trim();
const pick = re => Object.entries(tokens).filter(([k]) => re.test(k));
const refs = Object.entries(T.ROUTES).filter(([, r]) => r.ref).map(([u, r]) => [u, r.template]).concat([["/cities/akola/", "dashboard"]]);

const up = () => new Promise(res => { const q = http.get(B + "/", r => { r.resume(); res(r.statusCode < 500); }); q.on("error", () => res(false)); q.setTimeout(2000, () => { q.destroy(); res(false); }); });

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const shots = [];
  if (await up()) {
    const { chromium } = require("playwright"), br = await chromium.launch();
    for (const [u, t] of refs) for (const [w, h] of [[390, 844], [1440, 900]]) {
      const p = await br.newPage({ viewport: { width: w, height: h } });
      await p.goto(B + u, { waitUntil: "load" }); await p.waitForTimeout(600);
      const f = `${t}-${w}.png`; await p.screenshot({ path: path.join(OUT, f) }); shots.push([u, t, w, f]); await p.close();
    }
    await br.close();
  }
  const inv = T.inventory(), by = {};
  for (const r of inv) { const k = r.status === "hub" ? "hub" : `${r.template || "exception"} · ${r.status}`; by[k] = (by[k] || 0) + 1; }
  const sw = ([k, v]) => `<li><span class="sw" style="background:${esc(v)}"></span><code>${esc(k)}</code> ${esc(v)}</li>`;
  const html = `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Common Shade design system (local review)</title>
<link rel="stylesheet" href="${B}/fonts/fonts.css"><link rel="stylesheet" href="${B}/styles.css">
<style>body{background:var(--canvas,#FAF7F2);margin:0}main{max-width:var(--max,1400px);margin:0 auto;padding:24px var(--gutter,16px) 64px}ul.tok{list-style:none;padding:0;display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,260px),1fr));gap:8px}.sw{display:inline-block;width:20px;height:20px;border:1px solid var(--line);border-radius:4px;vertical-align:middle;margin-right:8px}.shots{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,320px),1fr));gap:16px}.shots img{width:100%;height:auto;border:1px solid var(--line);border-radius:8px}table{border-collapse:collapse}td,th{border-bottom:1px solid var(--line);padding:4px 8px;text-align:left}</style>
<main><p class="cs-kicker">Local review · not published</p><h1 class="cs-title cs-title--ed">Design system</h1><p class="cs-lead">Tokens read from styles.css, the type roles, the template inventory and the five reference routes as a reader sees them first.</p>
<h2 class="hub-h">Type roles</h2>
<h1 class="cs-title cs-title--ed">Editorial title, Anton</h1><h1 class="cs-title">Functional title, Hanken 800</h1><h2 class="hub-h">Section heading</h2><h3 style="font-size:var(--fs-18)">Subheading</h3><p class="cs-lead">Lead in Newsreader: a calm opening line.</p><p>Body text at 16px with a reading measure of about 68 characters, so a line stays comfortable on any screen.</p><p style="font-size:var(--fs-14)">Secondary text at 14px.</p><p class="eyebrow">Label at 12px</p>
<h2 class="hub-h">Colour</h2><ul class="tok">${pick(/^--(ink|orange|ember|break|amber|canvas|line|grey|sand|ev-|white)/).filter(([, v]) => /^#|rgb|hsl/.test(v)).map(sw).join("")}</ul>
<h2 class="hub-h">Spacing and grid</h2><ul class="tok">${pick(/^--(sp-|max|gutter|measure|fs-title|fs-lead|r-|pad-)/).map(([k, v]) => `<li><code>${esc(k)}</code> ${esc(v)}</li>`).join("")}</ul>
<h2 class="hub-h">Inventory</h2><p>${inv.length} routes: ${Object.entries(by).sort().map(([k, v]) => `${esc(k)} ${v}`).join(" · ")}.</p>
<table><thead><tr><th>Route</th><th>Template</th><th>Variant</th><th>Status</th><th>First useful element</th></tr></thead><tbody>${inv.filter(r => r.status === "migrated" && !/^\/(cities|opportunities)\/.+\/.+/.test(r.route) || r.status === "hub").slice(0, 60).map(r => `<tr><td>${esc(r.route)}</td><td>${esc(r.template || "-")}</td><td>${esc(r.variant || "-")}</td><td>${esc(r.status)}</td><td><code>${esc(r.first)}</code></td></tr>`).join("")}</tbody></table>
<h2 class="hub-h">Reference routes, first screen</h2>${shots.length ? `<div class="shots">${shots.map(([u, t, w, f]) => `<figure><img src="${f}" alt="${esc(u)} at ${w}px" loading="lazy"><figcaption>${esc(t)} · ${esc(u)} · ${w}px</figcaption></figure>`).join("")}</div>` : `<p>No screenshots: the local server did not answer on ${esc(B)}. Start it with <code>python3 -m http.server 8765</code> and run this again.</p>`}
</main></html>`;
  fs.writeFileSync(path.join(OUT, "index.html"), html);
  console.log(`design system preview: ${path.join(OUT, "index.html")} (${shots.length} screenshots, ${Object.keys(tokens).length} tokens, ${inv.length} routes)`);
})().catch(e => { console.error(e); process.exit(1); });
