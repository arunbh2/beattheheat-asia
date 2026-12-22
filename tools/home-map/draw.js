/* Common Shade: draws the homepage's map from the interactive map's own geometry (geometry.json, written by render.js).
   Same data, same places, same links: the systems as tinted sectors, every consequence as a dot in its system's colour,
   every link by kind, every break point as a green diamond. Three focal levels: the whole map quiet, one named path in
   orange with its stops labelled, and the heat at the centre. Looks are in home.css (.hm); this file holds no colour
   beyond each system's own.
     draw(G, D, { paths, quiet })
       paths  [{ id, edges, back, stops, phone }]: link ids of data/core/LINKS and the map's own spokes; the draw stops
              when one is not on the map. stops are [node id, words], with | for a line break; phone is the shorter list
              small screens show, set larger
       quiet  [[node id, words]]: a few more consequences named quietly, on wide screens only
   Labels place themselves: each tries spots round its dot and takes the one that crosses the fewest dots, links and
   other labels, so nothing here is positioned by hand. */
"use strict";
const R = 1330, ORANGE = "#F26430";
const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;");

module.exports = function draw(G, D, { paths, quiet = [] }) {
  const N = G.nodes, SYS = new Map(D.SYSTEMS.map(s => [s.id, s])), CN = new Map(D.CONSEQUENCES.map(c => [c.id, c])), E = new Map(G.edges.map(e => [e[0], e]));
  const flat = s => s.replace(/\s+/g, " "), name = id => flat((CN.get(id) || SYS.get(id)).label);
  const tight = d => d.replace(/ ([QLAZ])/g, "$1").replace(/ (?=-)/g, "");
  const width = (t, w, size) => [...t].reduce((a, c) => a + (G.widths[w][c] || 55), 0) / 100 * size;
  const link = id => { const e = E.get(id); if (!e) throw new Error(`home-map: the link ${id} is not on the map (tools/home-text.js MAP.paths). Run node tools/home-map/render.js if the map changed.`); return e; };
  const node = id => { if (!N[id]) throw new Error(`home-map: ${id} is not on the map (tools/home-text.js MAP)`); return N[id]; };
  // points along a link, for keeping labels off it
  const along = id => { const m = link(id)[2].match(/-?\d+/g).map(Number), out = [];
    for (let t = 0; t <= 1; t += .05) out.push(m.length === 4 ? [m[0] + (m[2] - m[0]) * t, m[1] + (m[3] - m[1]) * t] : [(1 - t) ** 2 * m[0] + 2 * t * (1 - t) * m[2] + t * t * m[4], (1 - t) ** 2 * m[1] + 2 * t * (1 - t) * m[3] + t * t * m[5]]);
    return out; };
  const hits = (b, q, r = 0) => q[0] + r > b[0] && q[0] - r < b[2] && q[1] + r > b[1] && q[1] - r < b[3];
  const boxes = (a, b) => a[0] < b[2] && a[2] > b[0] && a[1] < b[3] && a[3] > b[1];
  function place(stops, { size, weight, line, taken = [], avoid = [], ring = 0 }) {
    return stops.map(([id, t]) => { const n = node(id), L = t.split("|"), w = Math.max(...L.map(x => width(x, weight, size))), h = L.length * size * 1.06; let best = null;
      for (const g of [1, 1.8, 2.8, 4.2]) for (let k = 0; k < 24; k++) {
        const a = k * Math.PI / 12, cx = n.x + Math.cos(a) * (Math.max(n.r, ring) + 26 * g + w / 2 * Math.abs(Math.cos(a))), cy = n.y + Math.sin(a) * (Math.max(n.r, ring) + 26 * g + h / 2 * Math.abs(Math.sin(a)));
        const b = [cx - w / 2 - 14, cy - h / 2 - 8, cx + w / 2 + 14, cy + h / 2 + 8]; let s = g * 6;
        taken.forEach(q => { if (boxes(b, q)) s += 900; });
        line.forEach(p => { if (hits(b, p)) s += 22; });
        avoid.forEach(id => { const q = N[id]; if (hits(b, [q.x, q.y], Math.max(q.r, ring) + 6)) s += 400; });
        Object.values(N).forEach(q => { if (q !== n && hits(b, [q.x, q.y], q.r)) s += 14; });
        if (Math.hypot(cx, cy) < 230 + Math.min(w, h) / 2) s += 800;
        const far = Math.max(...[[b[0], b[1]], [b[2], b[1]], [b[0], b[3]], [b[2], b[3]]].map(p => Math.hypot(...p))); if (far > R - 10) s += (far - R + 10) * 2;
        if (!best || s < best.s) best = { s, cx, cy, b }; }
      taken.push(best.b); const x = Math.round(best.cx), y = best.cy - h / 2 + size * .82;
      return { b: best.b, svg: `<text x="${x}" y="${Math.round(y)}">${L.map((q, j) => j ? `<tspan x="${x}" dy="${Math.round(size * 1.06)}">${esc(q)}</tspan>` : esc(q)).join("")}</text>` }; }); }

  // the sectors, and each system's name outside the rim ("Water and..." keeps its first word on phones, home.css .w)
  let sectors = "", rim = "";
  G.slices.forEach(([id, d]) => { const s = SYS.get(id), n = node(id), th = Math.atan2(n.y, n.x), c = Math.cos(th), q = Math.sin(th);
    sectors += `<path d="${tight(d)}" fill="${s.color}"/>`;
    const L = s.label.split("\n"), size = 78, lh = 84, x = Math.round(c * (R + 44)), y = q * (R + 44) + (q < -.5 ? -(L.length - 1) * lh - 8 : q > .5 ? size * .85 : size * .32 - (L.length - 1) * lh / 2);
    const words = L.map((t, j) => { const m = t.match(/^(.*?)( (?:and|&) ?.*)$/), body = m ? esc(m[1]) + `<tspan class="w">${esc(m[2])}</tspan>` : esc(t); return j ? `<tspan class="w" x="${x}" dy="${lh}">${esc(t)}</tspan>` : body; }).join("");
    rim += `<a href="/story/#${id}" tabindex="-1"${id === "education" ? ' class="in"' : ""}><text x="${x}" y="${Math.round(y)}"${c > .3 ? "" : ` text-anchor="${c < -.3 ? "end" : "middle"}"`}>${words}</text></a>`; });

  // every link, by kind
  const kinds = { hub: "", direct: "", knock: "", cross: "", vicious: "" };
  G.edges.forEach(e => { if (!(e[1] in kinds)) throw new Error(`home-map: a link of an unknown kind, ${e[1]}`); kinds[e[1]] += tight(e[2]); });
  const links = Object.entries(kinds).map(([k, d]) => `<path class="he he-${k}" d="${d}"/>`).join("");

  // the named paths: solid links from the heat to the consequence, dotted where a link leads back into the cycle
  const P = paths.map(p => { const line = [...p.edges, ...p.back].flatMap(along), ids = p.stops.map(s => s[0]), all = [...new Set([...p.edges, ...p.back].flatMap(e => e.split(">")))].filter(x => x !== "heat");
    const wide = place(p.stops, { size: 82, weight: 700, line, avoid: ids, ring: 48 }), small = place(p.phone, { size: 122, weight: 700, line, avoid: ids, ring: 48 });
    return { boxes: wide.map(w => w.b), svg: `<g class="hr hr-${p.id}">${p.edges.map(e => `<path d="${tight(link(e)[2])}"/>`).join("")}${p.back.map(e => `<path class="bk" d="${tight(link(e)[2])}"/>`).join("")}` +
      all.map(id => `<circle cx="${node(id).x}" cy="${node(id).y}" r="${id === p.id ? 38 : 28}"${id === p.id ? ' class="to"' : ""}/>`).join("") +
      `<g class="ht">${wide.map(w => w.svg).join("")}</g><g class="ht ht-s">${small.map(w => w.svg).join("")}</g></g>` }; });
  const soft = place(quiet, { size: 66, weight: 500, line: P.length ? paths.flatMap(p => [...p.edges, ...p.back]).flatMap(along) : [], taken: P.flatMap(p => p.boxes), avoid: paths.flatMap(p => p.stops.map(s => s[0])) });

  const dots = Object.entries(N).filter(([id]) => id !== "heat").map(([id, n]) => { const sys = n.k === "domain" ? id : CN.get(id).sys;
    return `<a href="/story/#${id}" tabindex="-1" data-id="${id}"><title>${esc(name(id))}</title><circle cx="${n.x}" cy="${n.y}" r="${n.k === "domain" ? 34 : n.r + 2}" fill="${SYS.get(sys).color}"/></a>`; }).join("");
  const breaks = Object.entries(G.levers).map(([id, [x, y]]) => { const l = D.LEVERS.find(l => l.id === id); if (!l) throw new Error(`home-map: break point ${id} is not in LEVERS`);
    return `<a href="/story/#break-${id}" tabindex="-1" data-lever="${id}"><title>${esc("Where it breaks: " + l.title)}</title><path d="M${x} ${y - 19}l19 19-19 19-19-19z"/></a>`; }).join("");
  return `<svg class="hm" viewBox="-1640 -1545 3280 2995" xmlns="http://www.w3.org/2000/svg"><defs><marker id="hm-a" viewBox="0 0 10 10" refX="14.5" refY="5" markerWidth="3.6" markerHeight="3.6" orient="auto"><path d="M0 0L10 5L0 10z" fill="${ORANGE}"/></marker></defs>` +
    `<g class="hs">${sectors}</g>${links}<g class="hn">${dots}</g><g class="hv">${breaks}</g>` +
    `<g class="hq">${soft.map(w => w.svg).join("")}</g>${P.map(p => p.svg).join("")}` +
    `<a href="/story/#map-stage" tabindex="-1" data-id="heat"><title>Extreme heat</title><circle r="178"/><text class="hh"><tspan class="x" x="0" y="-12">EXTREME</tspan><tspan x="0" y="82">HEAT</tspan></text></a><g class="hl">${rim}</g></svg>`;
};
