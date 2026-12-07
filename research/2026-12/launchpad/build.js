#!/usr/bin/env node
// Common Shade: POS-3 draft. A landing page with the real map as its hero, the five doors from docs/positioning.md,
// the scale of what sits behind the map, and every page of the platform in one searchable index. A draft for the
// owner to review: it is written to research/2026-12/launchpad/preview.html (kept off the served site by _config.yml)
// and is not part of the build. Nothing on it is typed: the wheel is laid out here from data/core (the same systems,
// consequences, links, cycles and levers, and the same layout rules as script.js), counts come from
// data/site/counts.json, page titles from data/site/nav.json, and the page total from sitemap.xml.
//   node research/2026-12/launchpad/build.js            links point at https://beattheheat.asia (for review)
//   node research/2026-12/launchpad/build.js --local    links are site-relative (as the homepage would use them)
"use strict";
const fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, "..", "..", "..");
const core = f => JSON.parse(fs.readFileSync(path.join(ROOT, "data/core", f + ".json"), "utf8"));
const site = f => JSON.parse(fs.readFileSync(path.join(ROOT, "data/site", f + ".json"), "utf8"));
const SITE = process.argv.includes("--local") ? "" : "https://beattheheat.asia";
const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const u = p => SITE + p;

const SYSTEMS = core("SYSTEMS"), CONS = core("CONSEQUENCES"), LINKS = core("LINKS"), LOOPS = core("LOOPS"), LEVERS = core("LEVERS");
const C = site("counts"), NAV = site("nav");
const SIGNALS = (() => { try { const s = site("signals"); return (Array.isArray(s) ? s : s.records || s.signals || []).length; } catch (e) { return 0; } })();
const PAGES = (fs.readFileSync(path.join(ROOT, "sitemap.xml"), "utf8").match(/<loc>/g) || []).length;
const n = k => { if (!Number.isInteger(C[k])) throw new Error(`counts.json has no "${k}"`); return C[k]; };
const fmt = x => Number(x).toLocaleString("en");

/* ---------- the wheel: the same model and layout rules as script.js ---------- */
const HUB_R = 150, DOMAIN_RING = 470, DOMAIN_R = 40, RIM = 1330;
const sysById = Object.fromEntries(SYSTEMS.map(s => [s.id, s]));
const nodes = [{ id: "heat", kind: "hub", sys: "hub", label: "Extreme\nheat" }];
SYSTEMS.forEach(s => nodes.push({ id: s.id, kind: "domain", sys: s.id, label: s.label, desc: s.desc }));
CONS.forEach(c => sysById[c.sys] && nodes.push({ id: c.id, kind: "leaf", sys: c.sys, label: c.label, desc: c.desc }));
const byId = Object.fromEntries(nodes.map(x => [x.id, x]));
nodes.forEach(x => { x.loops = []; x.color = x.kind === "hub" ? "#F26430" : sysById[x.sys].color; });
const edges = [], edgeById = {};
const addEdge = (from, to, type) => { const id = from + ">" + to; if (!byId[from] || !byId[to] || edgeById[id]) return; const e = { id, from, to, type, loops: [] }; edges.push(e); edgeById[id] = e; };
SYSTEMS.forEach(s => addEdge("heat", s.id, "hub"));
CONS.forEach(c => addEdge(c.sys, c.id, "direct"));
LINKS.forEach(([from, to, why, flag]) => byId[from] && byId[to] && addEdge(from, to, flag === "loop" ? "vicious" : byId[from].sys === byId[to].sys ? "knock" : "cross"));
LOOPS.forEach(l => { l.edges = l.path.map((id, i) => id + ">" + l.path[(i + 1) % l.path.length]); l.edges.forEach(eid => edgeById[eid] && edgeById[eid].loops.push(l.id)); l.path.forEach(id => byId[id] && byId[id].loops.push(l.id)); });

// approximate label width for 600 13px Hanken Grotesk (script.js measures it on a canvas)
const tw = s => s.length * 7.1;
nodes.forEach(x => {
  const lines = x.label.split("\n");
  if (x.kind === "hub") { x.r = HUB_R; x.x = x.y = 0; x.box = { l: -HUB_R - 14, r: HUB_R + 14, t: -HUB_R - 14, b: HUB_R + 14 }; return; }
  if (x.kind === "domain") { x.r = DOMAIN_R; x.box = { l: -x.r - 30, r: x.r + 30, t: -x.r - 30, b: x.r + 30 }; return; }
  x.r = 11 + 3.2 * Math.min(x.loops.length, 5); x.dr = 20 + 5 * Math.min(x.loops.length, 5);   // drawn larger than the map's dots: the wheel is read whole, without labels
  const w = Math.max(...lines.map(tw)) + 8;
  x.box = { l: -Math.max(w / 2, x.r), r: Math.max(w / 2, x.r), t: -x.r, b: x.r + 4 + lines.length * 15.5 };
});
const weights = SYSTEMS.map(s => nodes.filter(x => x.kind === "leaf" && x.sys === s.id).length + 3 + (s.space || 0));
const total = weights.reduce((a, b) => a + b, 0);
let acc = -Math.PI / 2 - Math.PI * weights[0] / total;
SYSTEMS.forEach((s, i) => {
  const span = 2 * Math.PI * weights[i] / total; s.a0 = acc; s.a1 = acc + span; acc += span;
  const theta = (s.a0 + s.a1) / 2, d = byId[s.id]; d.theta = theta;
  d.x = d.ax = Math.cos(theta) * DOMAIN_RING; d.y = d.ay = Math.sin(theta) * DOMAIN_RING;
  const leaves = nodes.filter(x => x.kind === "leaf" && x.sys === s.id);
  const radii = leaves.length > 8 || s.rings === 3 ? [740, 960, 1180] : leaves.length > 4 ? [780, 1060] : [820, 1080];
  const spread = span * 0.84, rings = radii.map(() => []);
  leaves.forEach((x, j) => rings[j % radii.length].push(x));
  rings.forEach((ring, ri) => ring.forEach((x, j) => { const a = theta + spread * ((j + 0.5) / ring.length - 0.5); x.theta0 = theta; x.hw = spread / 2; x.x = x.ax = Math.cos(a) * radii[ri]; x.y = x.ay = Math.sin(a) * radii[ri]; }));
});
const movers = nodes.filter(x => x.kind !== "hub");
for (let it = 0; it < 600; it++) {
  for (let i = 0; i < nodes.length; i++) for (let j = i + 1; j < nodes.length; j++) {
    const a = nodes[i], b = nodes[j];
    const ox = Math.min(a.x + a.box.r, b.x + b.box.r) - Math.max(a.x + a.box.l, b.x + b.box.l) + 12;
    const oy = Math.min(a.y + a.box.b, b.y + b.box.b) - Math.max(a.y + a.box.t, b.y + b.box.t) + 12;
    if (ox <= 0 || oy <= 0) continue;
    const wa = a.kind === "hub" ? 0 : a.kind === "domain" ? 0.25 : 1, wb = b.kind === "hub" ? 0 : b.kind === "domain" ? 0.25 : 1, tot = wa + wb || 1;
    if (ox < oy) { const dir = (a.x + (a.box.l + a.box.r) / 2) < (b.x + (b.box.l + b.box.r) / 2) ? -1 : 1; a.x += dir * ox * wa / tot * 0.5; b.x -= dir * ox * wb / tot * 0.5; }
    else { const dir = (a.y + (a.box.t + a.box.b) / 2) < (b.y + (b.box.t + b.box.b) / 2) ? -1 : 1; a.y += dir * oy * wa / tot * 0.5; b.y -= dir * oy * wb / tot * 0.5; }
  }
  movers.forEach(x => {
    x.x += (x.ax - x.x) * 0.012; x.y += (x.ay - x.y) * 0.012;
    if (x.kind !== "leaf") return;
    let a = Math.atan2(x.y, x.x), d = a - x.theta0; d = Math.atan2(Math.sin(d), Math.cos(d));
    if (Math.abs(d) > x.hw) a = x.theta0 + Math.sign(d) * x.hw;
    const R = Math.max(690, Math.min(RIM - 70, Math.hypot(x.x, x.y))); x.x = Math.cos(a) * R; x.y = Math.sin(a) * R;
  });
}

/* ---------- drawing (world units; the svg scales) ---------- */
const f1 = v => v.toFixed(1);
const P = (r, a) => `${f1(Math.cos(a) * r)},${f1(Math.sin(a) * r)}`;
// a link stops at the edge of each dot; links between consequences bow towards the centre, so the web reads as threads
function geom(e) {
  const a = byId[e.from], b = byId[e.to], dx = b.x - a.x, dy = b.y - a.y, L = Math.hypot(dx, dy) || 1;
  const sx = a.x + dx / L * (a.r + 4), sy = a.y + dy / L * (a.r + 4), ex = b.x - dx / L * (b.r + 6), ey = b.y - dy / L * (b.r + 6);
  if (e.type === "hub" || e.type === "direct") return { d: `M${f1(sx)},${f1(sy)} L${f1(ex)},${f1(ey)}`, mx: (sx + ex) / 2, my: (sy + ey) / 2 };
  const k = e.type === "vicious" ? 0.62 : 0.5, cx = (a.x + b.x) / 2 * k, cy = (a.y + b.y) / 2 * k;
  return { d: `M${f1(sx)},${f1(sy)} Q${f1(cx)},${f1(cy)} ${f1(ex)},${f1(ey)}`, mx: 0.25 * sx + 0.5 * cx + 0.25 * ex, my: 0.25 * sy + 0.5 * cy + 0.25 * ey };
}
edges.forEach(e => Object.assign(e, geom(e)));
const levers = LEVERS.map(v => { const e = edgeById[v.edge.join(">")]; return e ? { id: v.id, title: v.title, text: v.text, when: v.when, x: e.mx, y: e.my, e: e.id } : null; }).filter(Boolean);
const plain = s => s.replace(/\n/g, " ");
const ringOf = x => x.kind === "hub" ? 0 : x.kind === "domain" ? 1 : Math.hypot(x.x, x.y) < 900 ? 2 : Math.hypot(x.x, x.y) < 1100 ? 3 : 4;

const START = LOOPS.find(l => l.id === "poverty") || LOOPS[0];
const r0 = HUB_R + 60;
const svg = `<svg class="wheel" viewBox="-1720 -1720 3440 3440" role="img" aria-labelledby="wheel-t wheel-d" focusable="false">
<title id="wheel-t">The map of extreme heat</title>
<desc id="wheel-d">Extreme heat at the centre, ${SYSTEMS.length} systems around it (${esc(SYSTEMS.map(s => plain(s.label)).join(", "))}), and ${CONS.length} consequences in the outer rings, joined by ${edges.length} sourced links and ${LOOPS.length} vicious cycles.</desc>
<defs><marker id="arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="3.4" markerHeight="3.4" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#F26430"/></marker></defs>
<g class="w-bg">${SYSTEMS.map(s => { const big = s.a1 - s.a0 > Math.PI ? 1 : 0; return `<path class="w-slice" data-sys="${s.id}" fill="${s.color}" d="M${P(r0, s.a0)} L${P(RIM, s.a0)} A${RIM},${RIM} 0 ${big} 1 ${P(RIM, s.a1)} L${P(r0, s.a1)} A${r0},${r0} 0 ${big} 0 ${P(r0, s.a0)} Z"/>`; }).join("")}
${[DOMAIN_RING, 900, 1200].map(r => `<circle class="w-ring" r="${r}"/>`).join("")}
${SYSTEMS.map(s => { const m = (s.a0 + s.a1) / 2, c = Math.cos(m), lx = c * (RIM + 36), ly = Math.sin(m) * (RIM + 36), an = c > 0.25 ? "start" : c < -0.25 ? "end" : "middle", L = s.label.split("\n"), up = Math.sin(m) < -0.3, dn = Math.sin(m) > 0.3;
  return `<text class="w-rim" data-sys="${s.id}" x="${f1(lx)}" y="${f1(ly)}" text-anchor="${an}">${L.map((t, j) => `<tspan x="${f1(lx)}" dy="${j ? "1.1em" : up ? -(L.length - 1) * 1.1 + "em" : dn ? "0.9em" : (0.35 - (L.length - 1) * 0.55) + "em"}">${esc(t.toUpperCase())}</tspan>`).join("")}</text>`; }).join("")}</g>
<g class="w-edges">${edges.map(e => `<path class="w-e w-e--${e.type}" data-e="${esc(e.id)}" data-sys="${byId[e.to].sys}" d="${e.d}"${e.type === "direct" ? ` stroke="${byId[e.to].color}"` : ""}/>`).join("")}</g>
<g class="w-loop" aria-hidden="true">${START.edges.filter(id => edgeById[id]).map(id => `<path d="${edgeById[id].d}" marker-end="url(#arr)"/>`).join("")}</g>
<g class="w-levers" aria-hidden="true">${levers.map(v => `<path class="w-lv" data-lv="${v.id}" d="M${f1(v.x)},${f1(v.y - 20)} l20,20 l-20,20 l-20,-20 z"/>`).join("")}</g>
<g class="w-nodes">${nodes.filter(x => x.kind !== "hub").map(x => `<g class="w-n w-n--${x.kind}" data-id="${x.id}" data-sys="${x.sys}" style="--d:${ringOf(x) * 90 + Math.round((Math.atan2(x.y, x.x) + Math.PI) * 30)}ms" transform="translate(${f1(x.x)} ${f1(x.y)})">${x.loops.length && x.kind === "leaf" ? `<circle class="w-n__loop" r="${f1((x.dr || x.r) + 9)}"/>` : ""}<circle class="w-n__dot" r="${f1(x.dr || (x.kind === "domain" ? 58 : x.r))}" fill="${x.color}"/><circle class="w-n__hit" r="${f1(Math.max(x.r + 16, 34))}"/></g>`).join("")}</g>
<g class="w-hub"><circle r="${HUB_R + 18}" class="w-hub__ring"/><circle r="${HUB_R}" class="w-hub__disc"/><text class="w-hub__t" text-anchor="middle"><tspan x="0" y="-8">EXTREME</tspan><tspan x="0" y="62">HEAT</tspan></text></g>
</svg>`;

/* ---------- data for the page script (labels only; the drawing is above) ---------- */
const DATA = {
  nodes: Object.fromEntries(nodes.filter(x => x.kind !== "hub").map(x => [x.id, { l: plain(x.label), s: x.sys, d: x.desc || "", k: x.kind, n: x.loops.length, x: Math.round(x.x), y: Math.round(x.y) }])),
  sys: SYSTEMS.map(s => ({ id: s.id, l: plain(s.label), c: s.color, d: s.desc, n: CONS.filter(c => c.sys === s.id).length })),
  loops: LOOPS.map(l => ({ id: l.id, name: l.name, sum: l.summary, ev: l.evidence, path: l.path, edges: l.edges.filter(id => edgeById[id]) })),
  levers: levers.map(v => ({ id: v.id, t: v.title, d: v.text, w: v.when, e: v.e })),
  geo: Object.fromEntries(edges.map(e => [e.id, e.d])),
  site: SITE, start: LOOPS.indexOf(START),
};

/* ---------- words ---------- */
const DOORS = [
  { id: "people", h: "Cities and people", p: "Where heat lands, and on whom.", art: "people", links: [
    ["/cities/", `${n("cities")} city pages`, "Heat today, over time and in the districts"],
    ["/who-is-at-risk/", "Who heat hits hardest", "The barriers behind unequal heat"],
    ["/heat-health-and-equity/", "Heat, health and the ability to act", "What has to change before protection is a real option"],
    ["/heat-and-disability/", "Disability and extreme heat", "Where an impairment meets a barrier"],
    ["/living-knowledge/", "Living Knowledge", "Local practices for living with heat"]] },
  { id: "action", h: "Action and plans", p: "What helps, and how to plan it.", art: "action", links: [
    ["/plan/", "Plan a response", "A workbook, saved in your browser"],
    ["/solutions/", `${n("solutions")} solutions`, "Each with its evidence and its limits"],
    ["/resources/heat-action-plans/india/", `${n("hapVerified")} heat action plans`, "India's plans, catalogued and verified"],
    ["/factory-heat/", "Guides by setting", "Factories, markets, construction sites, brick kilns"],
    ["/heat-tools/", `${n("heatTools")} tools in the Tool Finder`, "Apps, dashboards and guidance, each with its limits"]] },
  { id: "capital", h: "Capital, banks and insurance", p: "Who pays, and how money sees heat.", art: "capital", links: [
    ["/fund/public-finance/", "Public finance and procurement", "How treasuries see extreme heat"],
    ["/fund/banks-regulators/", "Banks, microfinance and regulators", "Where heat enters a loan"],
    ["/fund/private-capital/", "Private capital and markets", "How investors read heat"],
    ["/paying-when-heat-strikes/insurance/", "Heat insurance and financial protection", "Products, triggers and basis risk, explained"],
    ["/heat-economy/money/", `${n("funders")} funders, ${n("fundingProgrammes")} programmes`, "The funding landscape, and what needs funding"]] },
  { id: "continuity", h: "Continuity of essential services", p: "Power, water, food and care through a hot season.", art: "continuity", note: "A dedicated page on continuity is being researched; until its sources pass the check, these pages hold what is checked so far.", links: [
    ["/a-city-under-strain/", "A city under strain", "Power, water, clinics and trees through a five-day heatwave"],
    ["/understand/cooling-trap/", "The cooling trap", "Air conditioners, grids and passive cooling"],
    ["/understand/food-and-agriculture/", "From seed to plate", "Crops, cold chains and food prices"],
    ["/heat-and-security/", "Heat and security", "What defence documents see, and what they miss"]] },
  { id: "signals", h: "Signals and open data", p: "Which way things are moving, and the data behind it.", art: "signals", links: [
    ["/signals/", SIGNALS ? `${fmt(SIGNALS)} developments followed` : "Signals", "Commitments, findings and guidance on heat, step by step"],
    ["/whats-new/", "State of the field", "A monthly briefing built around one argument"],
    ["/evidence-map/", `${n("studies")} studies on the evidence map`, "Where the evidence is strong, and where it is thin"],
    ["/sources/open-data/", "Open data feeds", "Heat warnings and baselines, read on a schedule"],
    ["/for-ai/", "For AI agents", "Open files and a partner API, with the standards they carry"]] },
];
const SCALE = [
  [PAGES, "pages, all free to read", "#everything"],
  [n("sources"), "sources cited", "/sources/"],
  [n("organisations"), "organisations working on heat", "/heat-network/"],
  [n("businesses"), "businesses offering protection", "/heat-economy/businesses/"],
  [n("solutions"), "solutions, each with its evidence", "/solutions/"],
  [n("studies"), "studies on the evidence map", "/evidence-map/"],
  [n("hapVerified"), "heat action plans verified", "/resources/heat-action-plans/india/"],
  [n("glossaryTerms"), "terms explained in plain words", "/glossary/"],
];
const ROLES = [["a city official", "city"], ["a health worker", "health"], ["with workers or communities", "community"], ["a funder", "funder"], ["a researcher", "research"]];
const fill = t => String(t).replace(/\{([a-zA-Z]+)\}/g, (m, k) => Number.isInteger(C[k]) ? fmt(C[k]) : m);
const href = p => /^https?:/.test(p) ? p : p.startsWith("#") ? p : u(p);

// small drawn marks for the doors, in the site's line style
const ART = {
  people: `<circle cx="22" cy="16" r="6"/><path d="M22 22 V38 M22 38 L16 52 M22 38 L28 52 M22 27 L12 34 M22 27 L32 34"/><circle cx="46" cy="22" r="5"/><path d="M46 27 V40 M46 40 L41 52 M46 40 L51 52 M46 31 L38 37 M46 31 L54 37"/>`,
  action: `<path d="M10 52 H58"/><path d="M14 52 V26 L34 12 L54 26 V52"/><path d="M28 52 V36 H40 V52"/><path d="M8 28 L34 8 L60 28" stroke="#F26430"/>`,
  capital: `<path d="M8 52 H60 M12 46 H56 M16 46 V26 M28 46 V26 M40 46 V26 M52 46 V26 M10 26 H58 L34 10 Z"/>`,
  continuity: `<path d="M8 40 Q20 28 34 40 T60 40"/><path d="M34 8 L26 26 H36 L30 42" stroke="#F26430"/><path d="M8 52 H60"/>`,
  signals: `<circle cx="34" cy="30" r="4" fill="currentColor"/><path d="M26 38a11 11 0 0 1 0-16M42 22a11 11 0 0 1 0 16M19 45a21 21 0 0 1 0-30M49 15a21 21 0 0 1 0 30"/>`,
};

const html = `<title>Common Shade launchpad</title>
<meta name="claude:viewport-fit-sides" content="cover">
<meta name="robots" content="noindex">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Anton&family=Hanken+Grotesk:wght@400;600;700&family=Newsreader:ital,opsz,wght@0,6..72,400;1,6..72,400&display=swap" rel="stylesheet">
<style>
/* VOICE occasion, but calm and exact: a public evidence platform on harm, so awe comes from scale shown truthfully
   IDEA an observatory chart of one problem: the real wheel of the map, read like a sky chart, with every door beneath it
   PICTURE the map itself, laid out at build time from the site's data, with one vicious cycle traced in orange
   COLOUR ink ground for the chart, canvas below; orange for heat and cycles, green for break points, system colours as data
   TYPE Anton capitals for the title and figures, Hanken Grotesk for everything else, Newsreader for the one lede
   LAYOUT laptop: title, reading and controls left, the wheel large right; phone: title, wheel, reading, controls */
:root{color-scheme:light dark;--ink:#16202B;--canvas:#FAF7F2;--orange:#F26430;--break:#17703A;--leaf:#4CC38A;--line:light-dark(#E6DFD4,#2A3644);--bg:light-dark(#FAF7F2,#0F161E);--fg:light-dark(#16202B,#F1ECE4);--mute:light-dark(#5E6570,#A9B0B8);--card:light-dark(#FFFFFF,#16202B);--sand:light-dark(#F7F0E6,#141C25)}
:root[data-theme=light]{color-scheme:light}:root[data-theme=dark]{color-scheme:dark}
*{box-sizing:border-box;min-width:0}
body{margin:0;background:var(--bg);color:var(--fg);font:16px/1.55 "Hanken Grotesk",system-ui,sans-serif;overflow-x:clip}
a{color:inherit;text-decoration-color:var(--orange);text-underline-offset:3px;text-decoration-thickness:2px}
.in{max-width:1320px;margin:0 auto;padding-left:max(5vw,16px,env(safe-area-inset-left,0px));padding-right:max(5vw,16px,env(safe-area-inset-right,0px))}
.draft{margin:0;background:var(--orange);color:var(--ink);font-size:14px;line-height:1.4;padding-block:8px;font-weight:600}
.top{background:var(--ink);color:var(--canvas);border-bottom:1px solid rgba(250,247,242,.12)}
.top .in{display:flex;align-items:center;gap:20px;flex-wrap:wrap;padding-block:12px}
.brand{display:flex;align-items:center;gap:10px;text-decoration:none;font-weight:700;letter-spacing:.08em;font-size:14px}
.brand svg{width:28px;height:22px}
.top nav{display:flex;gap:4px 18px;flex-wrap:wrap;margin-left:auto;font-size:15px}
.top nav a{text-decoration:none;padding:6px 0}
.top nav a:hover{text-decoration:underline;text-decoration-color:var(--orange)}
.top .sig{color:#7FD6A6}
.hero{background:var(--ink);color:var(--canvas);padding-block:clamp(28px,4vw,56px) clamp(32px,4vw,64px)}
.hero .in{display:grid;grid-template-columns:minmax(0,5fr) minmax(0,7fr);gap:clamp(24px,4vw,56px);align-items:start}
.h1{font:400 clamp(44px,6.2vw,92px)/1.0 Anton,"Arial Narrow",sans-serif;letter-spacing:.005em;margin:0 0 18px;text-transform:uppercase}
.lede{font:400 clamp(18px,1.7vw,22px)/1.45 Newsreader,Georgia,serif;margin:0 0 20px;color:rgba(250,247,242,.92);max-width:36em}
.figs{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px;margin:0 0 22px;padding:0;list-style:none}
.figs li{border-top:1px solid rgba(250,247,242,.22);padding-top:8px}
.figs b{display:block;font:400 clamp(30px,3.2vw,44px)/1 Anton,sans-serif}
.figs span{font-size:13px;line-height:1.3;color:rgba(250,247,242,.78);display:block;margin-top:4px}
.find{display:flex;gap:8px;margin:0 0 14px}
.find input{flex:1;font:16px "Hanken Grotesk",sans-serif;padding:12px 14px;border-radius:999px;border:1px solid rgba(250,247,242,.35);background:rgba(250,247,242,.06);color:var(--canvas)}
.find input::placeholder{color:rgba(250,247,242,.62)}
.find input:focus-visible{outline:2px solid var(--orange);outline-offset:2px}
.btn{display:inline-flex;align-items:center;gap:8px;min-height:44px;padding:10px 18px;border-radius:999px;font-weight:700;text-decoration:none;border:1px solid transparent;cursor:pointer;font-size:15px;font-family:inherit;transition:transform .12s ease-out,background .12s}
.btn:active{transform:scale(.97)}
.btn--go{background:var(--orange);color:var(--ink)}
.btn--line{border-color:rgba(250,247,242,.45);color:var(--canvas);background:transparent}
.ctas{display:flex;gap:10px;flex-wrap:wrap;margin-bottom:8px}
.trust{font-size:14px;color:rgba(250,247,242,.78);margin:12px 0 0}
.stage{position:relative}
.wheel{display:block;width:100%;height:auto;aspect-ratio:1;touch-action:manipulation}
.w-slice{opacity:.16}
.w-ring{fill:none;stroke:rgba(250,247,242,.09);stroke-width:2}
.w-rim{font:600 40px "Hanken Grotesk",sans-serif;letter-spacing:.08em;fill:rgba(250,247,242,.74)}
.w-e{fill:none;stroke-linecap:round;transition:opacity .25s}
.w-e--hub{stroke:rgba(250,247,242,.32);stroke-width:4}
.w-e--direct{stroke-width:2.4;opacity:.5}
.w-e--knock,.w-e--cross{stroke:rgba(250,247,242,.2);stroke-width:2.4}
.w-e--vicious{stroke:rgba(242,100,48,.45);stroke-width:2.6}
.w-loop path{fill:none;stroke:var(--orange);stroke-width:10;stroke-linecap:round}
.w-lv{fill:var(--leaf);stroke:var(--ink);stroke-width:5;opacity:0;transition:opacity .25s}
.w-n{transition:opacity .25s}
.w-n__dot{stroke:var(--ink);stroke-width:4}
.w-n--domain .w-n__dot{stroke:rgba(250,247,242,.85);stroke-width:5}
.w-n__loop{fill:none;stroke:rgba(242,100,48,.55);stroke-width:3}
.w-n__hit{fill:transparent;cursor:pointer}
.w-hub__disc{fill:var(--orange)}
.w-hub__ring{fill:none;stroke:rgba(242,100,48,.45);stroke-width:5}
.w-hub__t{font:400 64px Anton,sans-serif;fill:var(--ink);letter-spacing:.02em}
.wheel.is-focus .w-e{opacity:.2}.wheel.is-focus .w-n{opacity:.45}.wheel.is-focus .w-slice{opacity:.1}
.wheel.is-focus .w-e.on{opacity:1}
.wheel.is-focus .w-n.on{opacity:1}
.wheel.is-focus .w-slice.on{opacity:.28}
.wheel.is-breaks .w-lv{opacity:1}
.wheel.is-breaks .w-loop{display:none}
.wheel.is-breaks .w-lv.on{fill:#9BE7BF;stroke:var(--canvas)}
.w-n.is-pick .w-n__dot{stroke:var(--canvas);stroke-width:8}
.wheel.is-focus .w-n.on .w-n__dot{stroke:var(--canvas)}
@media(prefers-reduced-motion:no-preference){
.w-n{animation:pop .5s cubic-bezier(.2,.8,.2,1) both;animation-delay:var(--d)}
.w-edges{animation:fade 1.4s ease-out .5s both}
.w-loop path{stroke-dasharray:var(--len,4000);stroke-dashoffset:0;animation:draw 1.1s ease-out both}
}
@keyframes pop{from{opacity:0;transform:var(--t,none) scale(.2)}}
@keyframes fade{from{opacity:0}}
@keyframes draw{from{stroke-dashoffset:var(--len,4000)}}
.tip{position:absolute;pointer-events:none;background:var(--canvas);color:var(--ink);font-size:14px;font-weight:700;line-height:1.3;padding:6px 10px;border-radius:8px;max-width:220px;transform:translate(-50%,-130%);white-space:normal}
.tip[hidden]{display:none}
.modes{display:flex;gap:6px;flex-wrap:wrap;margin:14px 0 0}
.modes button,.chips button{font:600 14px "Hanken Grotesk",sans-serif;min-height:40px;padding:8px 14px;border-radius:999px;border:1px solid rgba(250,247,242,.3);background:transparent;color:var(--canvas);cursor:pointer;transition:background .12s,transform .12s}
.modes button[aria-pressed=true]{background:var(--canvas);color:var(--ink);border-color:var(--canvas)}
.modes button:active,.chips button:active{transform:scale(.97)}
.chips{display:flex;gap:6px;flex-wrap:wrap;margin:10px 0 0;padding:0;list-style:none}
.chips button{min-height:34px;padding:6px 12px 6px 10px;display:inline-flex;align-items:center;gap:7px;font-size:13px}
.chips i{width:10px;height:10px;border-radius:50%;background:var(--c)}
.chips button[aria-pressed=true]{background:rgba(250,247,242,.14);border-color:var(--canvas)}
.read{margin-top:22px;border:1px solid rgba(250,247,242,.18);border-radius:14px;padding:18px 18px 16px;background:rgba(250,247,242,.04)}
.read__k{font-size:13px;font-weight:700;color:rgba(250,247,242,.78);margin:0 0 6px}
.read__k b{color:var(--orange)}
.read h2{font:700 22px/1.2 "Hanken Grotesk",sans-serif;margin:0 0 6px}
.read p{margin:0 0 10px;color:rgba(250,247,242,.9)}
.steps{display:flex;flex-wrap:wrap;gap:4px 6px;margin:0 0 12px;padding:0;list-style:none;font-size:14px;font-weight:600}
.steps li{display:flex;align-items:center;gap:6px}
.steps li+li::before{content:"→";color:var(--orange)}
.read__ctl{display:flex;gap:8px;flex-wrap:wrap;align-items:center}
.read__ctl .btn{min-height:40px;padding:8px 14px;font-size:14px}
.read__go{margin-left:auto;font-weight:700;font-size:14px}
.ev{display:inline-block;font-size:12px;font-weight:700;padding:2px 8px;border-radius:999px;border:1px solid currentColor;margin-left:6px}
.band{padding-block:clamp(40px,5vw,80px)}
.band+.band{border-top:1px solid var(--line)}
.h2{font:700 clamp(26px,2.6vw,34px)/1.15 "Hanken Grotesk",sans-serif;margin:0 0 8px;letter-spacing:-.01em}
.sub{color:var(--mute);margin:0 0 28px;max-width:44em}
.doors{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:14px;list-style:none;margin:0;padding:0}
.door{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:18px 16px 16px;display:flex;flex-direction:column}
.door svg{width:64px;height:56px;color:var(--fg);margin-bottom:8px}
.door h3{font:700 18px/1.2 "Hanken Grotesk",sans-serif;margin:0 0 4px}
.door>p{font-size:14px;color:var(--mute);margin:0 0 12px;line-height:1.45}
.door ul{list-style:none;margin:0;padding:0;display:grid;gap:10px}
.door li a{display:block;font-weight:700;font-size:15px;line-height:1.3;text-decoration:none}
.door li a:hover b{text-decoration:underline;text-decoration-color:var(--orange)}
.door li span{display:block;font-size:13px;font-weight:400;color:var(--mute);margin-top:2px;line-height:1.4}
.door__note{margin-top:auto!important;padding-top:12px;font-size:13px!important;line-height:1.45;color:var(--mute)}
.scale{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:0;list-style:none;margin:0;padding:0;border-top:1px solid var(--line)}
.scale li{border-bottom:1px solid var(--line);padding:18px 16px 18px 0}
.scale a{text-decoration:none;display:block}
.scale b{display:block;font:400 clamp(40px,5vw,72px)/1 Anton,sans-serif;font-variant-numeric:tabular-nums}
.scale span{display:block;margin-top:6px;font-size:15px;color:var(--mute)}
.scale a:hover span{color:var(--fg);text-decoration:underline;text-decoration-color:var(--orange)}
.foot-note{font-size:14px;color:var(--mute);margin:16px 0 0}
.idx-bar{display:flex;gap:12px;align-items:center;flex-wrap:wrap;margin:0 0 24px}
.idx-bar input{flex:1 1 280px;font:16px "Hanken Grotesk",sans-serif;padding:12px 16px;border-radius:999px;border:1px solid var(--line);background:var(--card);color:var(--fg)}
.idx-bar input:focus-visible{outline:2px solid var(--orange);outline-offset:2px}
.idx-bar output{font-size:14px;color:var(--mute)}
.idx{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:28px}
.idx h3{font:700 18px/1.2 "Hanken Grotesk",sans-serif;margin:0 0 4px}
.idx h3 a{text-decoration:none}
.idx .lead{font-size:14px;color:var(--mute);margin:0 0 12px}
.idx ul{list-style:none;margin:0;padding:0;display:grid;gap:8px}
.idx li a{font-size:15px;line-height:1.35;text-decoration:none}
.idx li a:hover{text-decoration:underline}
.idx li.t1 a{font-weight:700}
.idx li small{display:block;color:var(--mute);font-size:13px;line-height:1.4}
.idx li[hidden]{display:none}
.story{display:grid;grid-template-columns:minmax(0,7fr) minmax(0,5fr);gap:clamp(24px,4vw,56px);align-items:center}
.story__card{background:var(--ink);color:var(--canvas);border-radius:18px;padding:clamp(22px,3vw,36px)}
.story__card .h2{color:var(--canvas)}
.story__card p{color:rgba(250,247,242,.86)}
.acts{display:flex;flex-wrap:wrap;gap:6px 14px;list-style:none;margin:14px 0 20px;padding:0;font-weight:700;font-size:15px}
.acts li{display:flex;gap:8px;align-items:baseline}
.acts b{font:400 22px Anton,sans-serif;color:var(--orange)}
.roles{display:flex;flex-wrap:wrap;gap:8px;list-style:none;margin:10px 0 0;padding:0}
.roles a{display:inline-flex;min-height:44px;align-items:center;padding:8px 16px;border:1px solid var(--line);border-radius:999px;text-decoration:none;font-weight:600;background:var(--card)}
.roles a:hover{border-color:var(--orange)}
.foot{background:var(--ink);color:rgba(250,247,242,.8);font-size:14px}
.foot .in{display:flex;flex-wrap:wrap;gap:10px 24px;padding-block:28px;align-items:center}
.foot a{color:var(--canvas)}
.foot .brand{color:var(--canvas)}
@media(max-width:1180px){.doors{grid-template-columns:repeat(3,minmax(0,1fr))}.idx{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media(max-width:980px){.hero .in{grid-template-columns:minmax(0,1fr)}.stage{order:2;max-width:720px;margin:0 auto;width:100%}.hero-copy{display:contents}.hc-t{order:1}.hc-a{order:3}.hc-b{order:4}.story{grid-template-columns:minmax(0,1fr)}}
@media(max-width:700px){.doors{grid-template-columns:minmax(0,1fr)}.idx{grid-template-columns:minmax(0,1fr)}.scale{grid-template-columns:repeat(2,minmax(0,1fr))}.figs{grid-template-columns:repeat(2,minmax(0,1fr));row-gap:14px}.w-rim{display:none}.top nav{margin-left:0;width:100%;gap:2px 14px;font-size:14px}.top nav a{padding:4px 0}.stage{margin-top:-8px}.read__go{margin-left:0;width:100%}}
</style>

<p class="draft"><span class="in" style="display:block">Draft for review, not published. Every figure is read from the site's own data when this draft was built; links open the live site.</span></p>
<header class="top"><div class="in">
  <a class="brand" href="${u("/")}"><svg viewBox="0 0 26 20" aria-hidden="true"><path d="M2.5 8 Q13 -1 23.5 8" fill="none" stroke="#F26430" stroke-width="4" stroke-linecap="round"/><path d="M6.5 7 V18.5 M19.5 7 V18.5" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>COMMON SHADE</a>
  <nav aria-label="Sections">${NAV.groups.map(g => `<a href="${u(g.hub)}">${esc(g.label.split(" ")[0])}</a>`).join("")}<a class="sig" href="${u("/signals/")}">Signals</a><a href="${u("/#explore")}">The full map</a></nav>
</div></header>

<main>
<section class="hero" aria-labelledby="h1"><div class="in">
  <div class="hero-copy">
    <h1 class="h1 hc-t" id="h1">Extreme heat, seen whole</h1>
    <div class="hc-a">
      <p class="lede">One map of how heat reaches health, income, homes and the services people rely on across South and Southeast Asia, how one harm leads to the next, and where each cycle can be broken. Every link is sourced; where the evidence is thin, the map says so.</p>
      <ul class="figs">
        <li><b>${CONS.length}</b><span>consequences</span></li>
        <li><b>${SYSTEMS.length}</b><span>systems</span></li>
        <li><b>${LOOPS.length}</b><span>vicious cycles</span></li>
        <li><b>${LEVERS.length}</b><span>places to break them</span></li>
      </ul>
    </div>
    <div class="hc-b">
      <form class="find" role="search" action="#everything" data-find><label class="sr" for="q" style="position:absolute;left:-9999px">Find a page, a place or a topic</label><input id="q" type="search" placeholder="Find a page, a city or a topic" autocomplete="off"><button class="btn btn--go" type="submit">Find</button></form>
      <div class="ctas"><a class="btn btn--line" href="${u("/#explore")}">Open the full map</a><a class="btn btn--line" href="#doors">Choose a way in</a></div>
      <div class="read" aria-live="polite" data-read>
        <p class="read__k" data-read-k>Vicious cycle <b>${LOOPS.indexOf(START) + 1}</b> of ${LOOPS.length}<span class="ev">${START.evidence === "established" ? "Established" : "Emerging"} evidence</span></p>
        <h2 data-read-h>${esc(START.name)}</h2>
        <ul class="steps" data-read-steps>${START.path.map(id => `<li>${esc(plain((byId[id] || {}).label || id))}</li>`).join("")}</ul>
        <p data-read-p>${esc(START.summary)}</p>
        <div class="read__ctl" data-ctl><button type="button" class="btn btn--line" data-prev aria-label="Previous">←</button><button type="button" class="btn btn--line" data-next aria-label="Next">→</button><button type="button" class="btn btn--line" data-play aria-pressed="false">Play every cycle</button><a class="read__go" data-read-go href="${u("/#loop-" + START.id)}">Follow it on the full map <span aria-hidden="true">→</span></a></div>
      </div>
      <p class="trust">Free, open and sourced. No sign-up; what you choose stays in your browser.</p>
    </div>
  </div>
  <div class="stage" data-stage>
    ${svg}
    <p class="tip" data-tip hidden></p>
    <div class="modes" role="group" aria-label="What the map shows"><button type="button" data-mode="cycles" aria-pressed="true">Vicious cycles</button><button type="button" data-mode="breaks" aria-pressed="false">Where they can be broken</button></div>
    <ul class="chips" aria-label="Systems">${SYSTEMS.map(s => `<li><button type="button" data-sys="${s.id}" aria-pressed="false" style="--c:${s.color}"><i aria-hidden="true"></i>${esc(plain(s.label))}</button></li>`).join("")}</ul>
  </div>
</div></section>

<section class="band" id="doors" aria-labelledby="doors-h"><div class="in">
  <h2 class="h2" id="doors-h">Five ways in</h2>
  <p class="sub">Start from what you work on. Each way in leads to the pages that hold the evidence, the tools and the people already at work.</p>
  <ul class="doors">${DOORS.map(d => `<li class="door" id="door-${d.id}"><svg viewBox="0 0 68 60" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">${ART[d.art]}</g></svg><h3>${esc(d.h)}</h3><p>${esc(d.p)}</p><ul>${d.links.map(([p, t, s]) => `<li><a href="${href(p)}"><b>${esc(t)}</b><span>${esc(s)}</span></a></li>`).join("")}</ul>${d.note ? `<p class="door__note">${esc(d.note)}</p>` : ""}</li>`).join("")}</ul>
</div></section>

<section class="band" aria-labelledby="scale-h"><div class="in">
  <h2 class="h2" id="scale-h">What sits behind the map</h2>
  <p class="sub">Each figure is counted from the site's own records when it is built, and links to where the records are.</p>
  <ul class="scale">${SCALE.map(([v, l, p]) => `<li><a href="${href(p)}"><b>${fmt(v)}</b><span>${esc(l)}</span></a></li>`).join("")}</ul>
</div></section>

<section class="band" id="everything" aria-labelledby="idx-h"><div class="in">
  <h2 class="h2" id="idx-h">Everything, on one page</h2>
  <p class="sub">Every section of the platform and the pages in it. Type to narrow the list.</p>
  <div class="idx-bar"><label for="idx-q" style="position:absolute;left:-9999px">Narrow the list</label><input id="idx-q" type="search" placeholder="Try: insurance, Dhaka, disability, cool roofs" autocomplete="off" data-idx-q><output data-idx-n aria-live="polite"></output></div>
  <div class="idx" data-idx>${NAV.groups.map(g => `<section><h3><a href="${u(g.hub)}">${esc(g.h || g.label)}</a></h3>${g.lead ? `<p class="lead">${esc(fill(g.lead))}</p>` : ""}<ul>${g.items.map(([p, t, s, tier]) => `<li class="t${tier}" data-k="${esc((t + " " + fill(s)).toLowerCase())}"><a href="${href(p)}">${esc(fill(t))}</a>${tier === 1 ? `<small>${esc(fill(s))}</small>` : ""}</li>`).join("")}</ul></section>`).join("")}</div>
</div></section>

<section class="band" aria-labelledby="story-h"><div class="in story">
  <div class="story__card">
    <h2 class="h2" id="story-h">Or take the long way</h2>
    <p>The story of heat in five short acts, about fifteen minutes: feel it, see how it connects, where it lands, what helps, and what we hold up together.</p>
    <ol class="acts"><li><b>1</b>Feel it</li><li><b>2</b>See how it connects</li><li><b>3</b>Where it lands</li><li><b>4</b>What helps</li><li><b>5</b>Together</li></ol>
    <a class="btn btn--go" href="${u("/#act-1")}">Begin the story</a>
  </div>
  <div>
    <h3 class="h2" style="font-size:22px">Or a short path for your role</h3>
    <p class="sub" style="margin-bottom:8px">Each opens a few stops, with how long each takes.</p>
    <ul class="roles">${ROLES.map(([t, k]) => `<li><a href="${u("/#start")}" data-door="${k}">I work as ${esc(t)}</a></li>`).join("")}</ul>
  </div>
</div></section>
</main>

<footer class="foot"><div class="in">
  <a class="brand" href="${u("/")}"><svg viewBox="0 0 26 20" aria-hidden="true"><path d="M2.5 8 Q13 -1 23.5 8" fill="none" stroke="#F26430" stroke-width="4" stroke-linecap="round"/><path d="M6.5 7 V18.5 M19.5 7 V18.5" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>COMMON SHADE</a>
  <span>Free, open and non-commercial. Text under CC BY 4.0.</span>
  <a href="${u("/approach/")}">How we work</a><a href="${u("/privacy/")}">Privacy</a><a href="${u("/corrections/")}">Corrections</a><a href="${u("/cite/")}">Cite</a><a href="${u("/for-ai/")}">For AI agents</a>
</div></footer>

<script>
{
const D = ${JSON.stringify(DATA)};
const $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => [...(r || document).querySelectorAll(s)];
const W = $(".wheel"), stage = $("[data-stage]"), tip = $("[data-tip]"), loopG = $(".w-loop");
const R = { k: $("[data-read-k]"), h: $("[data-read-h]"), steps: $("[data-read-steps]"), p: $("[data-read-p]"), go: $("[data-read-go]") };
const NS = "http://www.w3.org/2000/svg";
let mode = "cycles", li = D.start, vi = 0, timer = null;
const lab = id => (D.nodes[id] || {}).l || (id === "heat" ? "Extreme heat" : id);
function clear() { $$(".on", W).forEach(e => e.classList.remove("on")); $$(".is-pick", W).forEach(e => e.classList.remove("is-pick")); }
function focusOn(ids, eids, sys) {
  clear(); W.classList.add("is-focus");
  ids.forEach(id => { const g = W.querySelector('[data-id="' + id + '"]'); g && g.classList.add("on"); });
  eids.forEach(id => { const e = W.querySelector('[data-e="' + CSS.escape(id) + '"]'); e && e.classList.add("on"); });
  (sys || []).forEach(s => $$('.w-slice[data-sys="' + s + '"]', W).forEach(e => e.classList.add("on")));
}
function steps(list) { R.steps.textContent = ""; list.forEach(t => { const x = document.createElement("li"); x.textContent = t; R.steps.appendChild(x); }); R.steps.hidden = !list.length; }
function kicker(a, b, c, ev) { R.k.textContent = a + " "; const x = document.createElement("b"); x.textContent = b; R.k.append(x, " of " + c); if (ev) { const s = document.createElement("span"); s.className = "ev"; s.textContent = ev; R.k.appendChild(s); } }
function drawLoop(l) {
  loopG.textContent = "";
  l.edges.forEach(id => { const p = document.createElementNS(NS, "path"); p.setAttribute("d", D.geo[id]); p.setAttribute("marker-end", "url(#arr)"); loopG.appendChild(p); try { p.style.setProperty("--len", Math.ceil(p.getTotalLength())); } catch (e) {} });
}
function showLoop(i) {
  li = (i + D.loops.length) % D.loops.length; const l = D.loops[li];
  drawLoop(l); focusOn(l.path, l.edges, [...new Set(l.path.map(id => (D.nodes[id] || {}).s).filter(Boolean))]);
  kicker("Vicious cycle", li + 1, D.loops.length, l.ev === "established" ? "Established evidence" : "Emerging evidence");
  R.h.textContent = l.name; steps(l.path.map(lab)); R.p.textContent = l.sum; R.go.href = D.site + "/#loop-" + l.id; R.go.firstChild.textContent = "Follow it on the full map ";
}
function showLever(i) {
  vi = (i + D.levers.length) % D.levers.length; const v = D.levers[vi], [a, b] = v.e.split(">");
  focusOn([a, b], [v.e], [(D.nodes[b] || {}).s]); const m = W.querySelector('[data-lv="' + v.id + '"]'); m && m.classList.add("on");
  kicker("Break point", vi + 1, D.levers.length, ({ season: "Works this season", years: "1 to 3 years", decade: "A decade or more" })[v.w]);
  R.h.textContent = v.t; steps([lab(a), lab(b)]); R.p.textContent = v.d; R.go.href = D.site + "/#break-" + v.id; R.go.firstChild.textContent = "See it on the full map ";
}
function showSys(id) {
  const s = D.sys.find(x => x.id === id), ids = Object.keys(D.nodes).filter(k => D.nodes[k].s === id);
  focusOn(ids, $$('.w-e[data-sys="' + id + '"]', W).map(e => e.dataset.e), [id]);
  R.k.textContent = "System"; R.h.textContent = s.l; steps([]); R.p.textContent = s.d + " " + s.n + " consequences on the map."; R.go.href = D.site + "/#explore"; R.go.firstChild.textContent = "Open it on the full map ";
}
function showNode(id) {
  const x = D.nodes[id]; if (!x) return; const e = Object.keys(D.geo).filter(k => k.split(">").includes(id));
  focusOn([id, ...e.flatMap(k => k.split(">"))], e, [x.s]); const g = W.querySelector('[data-id="' + id + '"]'); g && g.classList.add("is-pick");
  R.k.textContent = (D.sys.find(s => s.id === x.s) || {}).l || ""; R.h.textContent = x.l; steps([]);
  R.p.textContent = (x.d || "") + (x.n ? " Caught in " + x.n + " vicious cycle" + (x.n > 1 ? "s" : "") + "." : ""); R.go.href = D.site + "/#explore"; R.go.firstChild.textContent = "Explore it on the full map ";
}
function setMode(m) { stop(); mode = m; W.classList.toggle("is-breaks", m === "breaks"); $$("[data-mode]").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.mode === m))); $$(".chips [aria-pressed]").forEach(b => b.setAttribute("aria-pressed", "false")); $("[data-play]").textContent = m === "breaks" ? "Play every break point" : "Play every cycle"; m === "breaks" ? showLever(vi) : showLoop(li); }
function step(d) { mode === "breaks" ? showLever(vi + d) : showLoop(li + d); }
function stop() { if (timer) { clearInterval(timer); timer = null; } const p = $("[data-play]"); p.setAttribute("aria-pressed", "false"); p.textContent = mode === "breaks" ? "Play every break point" : "Play every cycle"; }
$("[data-prev]").addEventListener("click", () => { stop(); step(-1); });
$("[data-next]").addEventListener("click", () => { stop(); step(1); });
$("[data-play]").addEventListener("click", e => { if (timer) return stop(); step(1); timer = setInterval(() => step(1), 5200); e.currentTarget.setAttribute("aria-pressed", "true"); e.currentTarget.textContent = "Pause"; });
$$("[data-mode]").forEach(b => b.addEventListener("click", () => setMode(b.dataset.mode)));
$$(".chips [data-sys]").forEach(b => b.addEventListener("click", () => { stop(); const on = b.getAttribute("aria-pressed") === "true"; $$(".chips [aria-pressed]").forEach(x => x.setAttribute("aria-pressed", "false")); if (on) return setMode(mode); b.setAttribute("aria-pressed", "true"); loopG.textContent = ""; showSys(b.dataset.sys); }));
// a dot: its name on hover, its links on a tap
function place(ev, id) { const r = stage.getBoundingClientRect(); tip.textContent = lab(id); tip.hidden = false; tip.style.left = (ev.clientX - r.left) + "px"; tip.style.top = (ev.clientY - r.top) + "px"; }
$$(".w-n", W).forEach(g => { const id = g.dataset.id;
  g.addEventListener("pointermove", ev => ev.pointerType === "mouse" && place(ev, id));
  g.addEventListener("pointerleave", () => { tip.hidden = true; });
  g.addEventListener("click", ev => { stop(); loopG.textContent = ""; place(ev, id); showNode(id); }); });
document.addEventListener("keydown", e => { if (e.target.closest("input")) return; if (e.key === "ArrowRight") { stop(); step(1); } if (e.key === "ArrowLeft") { stop(); step(-1); } });
$$(".w-loop path", W).forEach(p => { try { p.style.setProperty("--len", Math.ceil(p.getTotalLength())); } catch (e) {} });
showLoop(li);
// the index: type to narrow; the hero's search hands its words to it
const q = $("[data-idx-q]"), out = $("[data-idx-n]"), items = $$("[data-idx] li");
function filter() { const t = q.value.trim().toLowerCase(); let n = 0; items.forEach(x => { const hit = !t || x.dataset.k.includes(t); x.hidden = !hit; n += hit; }); $$("[data-idx] section").forEach(s => { s.hidden = !$$("li:not([hidden])", s).length; }); out.textContent = t ? n + " of " + items.length + " pages" : items.length + " pages in the menu, more in each section"; }
q.addEventListener("input", filter); filter();
$("[data-find]").addEventListener("submit", e => { e.preventDefault(); q.value = $("#q").value; filter(); $("#everything").scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }); q.focus({ preventScroll: true }); });
}
</script>
`;
const out = path.join(__dirname, "preview.html");
fs.writeFileSync(out, html);
console.log(`launchpad draft: ${path.relative(ROOT, out)} (${Math.round(html.length / 1024)} KB): ${nodes.length - 1} dots, ${edges.length} links, ${LOOPS.length} cycles, ${levers.length} break points, ${NAV.groups.reduce((a, g) => a + g.items.length, 0)} pages in the index, ${PAGES} pages in all`);
