// Common Shade: the drawings on /story/. One street in South or Southeast Asia, drawn with its shadows worked out from
// the sun's angle, so the shade on the ground sits where a roof of that height would put it. The same street opens and
// closes the story; four moments of a day and one room cut open belong to the same family. Faceless, flat fills, a 2.2px
// ink line, no gradients. Colour keeps its site meaning: orange is heat or the one thing to notice, green a proposal.
// Nothing here is loaded by another page. tools/build-story-essay.js places the drawings; words are in words.js.
"use strict";
const INK = "#16202B", PAPER = "#FAF7F2", SAND = "#F0E4D2", WALL = "#F6EFE6", LINE = "#C9C2B6", OR = "#F26430", GOLD = "#E9B44C",
  WARM = "#F3B08E", COOL = "#5E8E88", GREEN = "#1D6E64", LEAF = "#3F8A6B", SHADE = "#3B4753", NIGHT = "#223040", LAMP = "#F4D9A6", SKY = "#F3EADC";
const SKIN = ["#8A5A3C", "#A9714B", "#6F452D", "#C08B63"], HAIR = "#241A17";
const r1 = n => Math.round(n * 10) / 10;
const p = (d, fill = "none", w = 2.2, more = "") => `<path d="${d}" fill="${fill}"${w ? ` stroke="${INK}" stroke-width="${w}"` : ""}${more}/>`;
const box = (x, y, w, h, fill = "none", sw = 2.2, more = "") => `<rect x="${r1(x)}" y="${r1(y)}" width="${r1(w)}" height="${r1(h)}" fill="${fill}"${sw ? ` stroke="${INK}" stroke-width="${sw}"` : ""}${more}/>`;
const dot = (x, y, r, fill = "none", sw = 2.2, more = "") => `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r}" fill="${fill}"${sw ? ` stroke="${INK}" stroke-width="${sw}"` : ""}${more}/>`;
const at = (x, y, s, k = 1, f = 1) => `<g transform="translate(${r1(x)} ${r1(y)})${k !== 1 || f !== 1 ? ` scale(${r1(k * f * 100) / 100} ${k})` : ""}">${s}</g>`;
const svg = (w, h, body, cls = "") => `<svg${cls ? ` class="${cls}"` : ` xmlns="http://www.w3.org/2000/svg"`} viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" aria-hidden="true" focusable="false"><g stroke-linecap="round" stroke-linejoin="round">${body}</g></svg>`;

// ---- light ----
// The street looks north: morning sun on the right, afternoon sun on the left. A roof's shadow moves by height / tan(angle).
const HOURS = { 9: { deg: 35, dir: -1 }, 12: { deg: 78, dir: 1 }, 15: { deg: 41, dir: 1 } };
const shift = (h, hour) => HOURS[hour].dir * h / Math.tan(HOURS[hour].deg * Math.PI / 180);
const roofShade = (x0, x1, h, hour) => [x0 + shift(h, hour), x1 + shift(h, hour)];
// an upright screen of height h standing at x shades the ground from its foot to the end of its shadow
const screenShade = (x, h, hour) => { const e = x + shift(h, hour); return [Math.min(x, e), Math.max(x, e)]; };
const inShade = (x, spans) => spans.some(([a, b]) => x > a && x < b);
const patch = ([a, b], y0, y1, cls = "", skew = 14) => `<path${cls ? ` class="${cls}"` : ""} d="M${r1(a + skew)} ${y0}H${r1(b + skew)}L${r1(b - skew)} ${y1}H${r1(a - skew)}Z" fill="${SHADE}"/>`;

// ---- people: feet at 0,0, about 120 tall ----
const limb = (pts, col, w = 5.4) => { const d = "M" + pts.map(q => q.join(" ")).join("L"); return `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${w + 3.6}"/><path d="${d}" fill="none" stroke="${col}" stroke-width="${w}"/>`; };
const feet = (a = -7, b = 7, col = INK) => `<path d="M${a - 1} -1h-6M${b} -1h6" stroke="${col}" stroke-width="4" fill="none"/>`;
// o: skin 0-3, top colour (or a class that changes with the hour), wear, hair, arms [[elbow],[hand]] x2, extra
function person(o = {}) {
  const sk = SKIN[o.skin || 0], top = o.cls ? `${WARM}" class="${o.cls}` : (o.top || WARM), low = o.low || "#5B6673";
  const L = o.left || [[-19, -76], [-17, -56]], R = o.right || [[19, -76], [17, -56]];
  let s = "";
  if (o.behind) s += o.behind;
  if (o.back !== false) s += limb([[-10, -91], ...L], sk);
  if (o.wear === "sari") s += feet(-5, 6) + `<path d="M-11 -60Q-17 -28 -15 -4Q0 1 15 -4Q17 -30 11 -60Z" fill="${top}" stroke="${INK}" stroke-width="2.2"/>` + `<path d="M-11 -92Q0 -99 11 -92L12 -58H-12Z" fill="${o.under || PAPER}" stroke="${INK}" stroke-width="2.2"/>` + `<path d="M-13 -58L4 -96L12 -92L13 -56Q0 -50 -13 -58Z" fill="${top}" stroke="${INK}" stroke-width="2.2"/><path d="M-4 -52Q-8 -26 -5 -4M5 -52Q3 -26 6 -4" fill="none" stroke="${INK}" stroke-width="1.3" opacity=".55"/>`;
  else if (o.wear === "kurta") s += feet() + p("M-9 -40L-10 -3H-3L0 -34L3 -3H10L9 -40Z", low) + `<path d="M-11 -93Q0 -99 11 -93L15 -36Q0 -31 -15 -36Z" fill="${top}" stroke="${INK}" stroke-width="2.2"/>`;
  else if (o.wear === "lungi") s += feet() + p("M-11 -58L-14 -12Q0 -8 14 -12L11 -58Z", low) + `<path d="M-6 -56L-8 -14M1 -56V-11M7 -56L9 -14" fill="none" stroke="${INK}" stroke-width="1.3" opacity=".5"/>` + `<path d="M-11 -93Q0 -99 11 -93L13 -56H-13Z" fill="${top}" stroke="${INK}" stroke-width="2.2"/>`;
  else s += feet() + p("M-11 -58L-11 -3H-3L0 -44L3 -3H11L11 -58Z", low) + `<path d="M-11 -93Q0 -99 11 -93L13 -54H-13Z" fill="${top}" stroke="${INK}" stroke-width="2.2"/>`;
  s += limb([[10, -91], ...R], sk);
  s += `<path d="M-3.4 -101V-94H3.4V-101" fill="${sk}" stroke="${INK}" stroke-width="1.8"/>` + head(0, -109, sk, o.hair);
  return s + (o.extra || "");
}
function head(x, y, sk, hair = "short") {
  const c = `<circle cx="${x}" cy="${y}" r="9" fill="${sk}" stroke="${INK}" stroke-width="2.2"/>`;
  const H = {
    short: `<path d="M${x - 9} ${y - 1}Q${x - 9} ${y - 11} ${x} ${y - 11}T${x + 9} ${y - 1}Q${x + 3} ${y - 6} ${x - 9} ${y - 1}Z" fill="${HAIR}"/>`,
    bun: `<circle cx="${x - 9}" cy="${y + 1}" r="4.6" fill="${HAIR}"/><path d="M${x - 9} ${y + 2}Q${x - 10} ${y - 11} ${x} ${y - 11}T${x + 9} ${y - 2}Q${x + 1} ${y - 6} ${x - 9} ${y + 2}Z" fill="${HAIR}"/>`,
    grey: `<path d="M${x - 9} ${y + 1}Q${x - 10} ${y - 11} ${x} ${y - 11}T${x + 9} ${y - 1}Q${x + 2} ${y - 7} ${x - 9} ${y + 1}Z" fill="#CFC8BE" stroke="${INK}" stroke-width="1.4"/>`,
    scarf: `<path d="M${x - 8} ${y + 12}Q${x - 15} ${y - 11} ${x} ${y - 12}Q${x + 13} ${y - 11} ${x + 9} ${y + 11}Q${x + 8} ${y - 4} ${x + 1} ${y - 5}Q${x - 6} ${y - 4} ${x - 8} ${y + 12}Z" fill="${GOLD}" stroke="${INK}" stroke-width="1.8"/>`,
    cap: `<path d="M${x - 9} ${y - 2}Q${x - 9} ${y - 11} ${x} ${y - 11}T${x + 9} ${y - 2}H${x + 15}" fill="${PAPER}" stroke="${INK}" stroke-width="2"/>`,
    hat: `<path d="M${x - 19} ${y - 3}L${x} ${y - 17}L${x + 19} ${y - 3}Z" fill="${GOLD}" stroke="${INK}" stroke-width="2"/>`
  };
  return c + (H[hair] || H.short);
}
// seated, facing right: seat height 34
function seated(o = {}) {
  const sk = SKIN[o.skin || 0], top = o.cls ? `${WARM}" class="${o.cls}` : (o.top || WARM);
  return limb([[-3, -72], [12, -56], [22, -46]], sk) + p("M-10 -40H24V-2H15V-30H-10Z", o.low || "#5B6673") + `<path d="M15 -1h11" stroke="${INK}" stroke-width="4"/>` +
    `<path d="M-11 -76Q-1 -82 8 -76L10 -38H-13Z" fill="${top}" stroke="${INK}" stroke-width="2.2"/>` + limb([[2, -72], ...(o.arm || [[14, -58], [25, -50]])], sk) +
    `<path d="M-4 -84V-77H3V-84" fill="${sk}" stroke="${INK}" stroke-width="1.8"/>` + head(0, -92, sk, o.hair) + (o.extra || "");
}
const child = (o = {}) => at(0, 0, person(o), .66);
const bag = (x, y) => p(`M${x - 7} ${y}h14l2 17h-18Z`, PAPER, 1.9) + p(`M${x - 3} ${y}q3 -7 6 0`, "none", 1.6);

// ---- street furniture ----
const crate = (x, y, w = 38, h = 22, fill = GOLD) => box(x, y - h, w, h, SAND, 2) + `<path d="M${x} ${r1(y - h / 2)}h${w}" stroke="${INK}" stroke-width="1.2"/>` + [0.2, 0.5, 0.8].map(k => dot(x + w * k, y - h - 3, 5.6, fill, 1.7)).join("");
const scale = (x, y) => p(`M${x - 13} ${y}h26l-4 -11h-18Z`, PAPER, 2) + dot(x, y - 5.5, 2.6, "none", 1.4) + p(`M${x} ${y - 11}v-5M${x - 14} ${y - 16}h28`, "none", 2);
const pot = (x, y, fill = "#B9683F") => p(`M${x - 6} ${y - 26}h12l-2 5q12 5 9 14q-2 7 -8 7h-10q-6 0 -8 -7q-3 -9 9 -14Z`, fill, 2);
const tap = (x, y) => p(`M${x - 5} ${y}v-46h10v46Z`, PAPER, 2) + p(`M${x + 5} ${y - 38}h11v7`, "none", 2.4) + p(`M${x + 16} ${y - 25}v5`, "none", 1.8);
const tree = (x, y, k = 1) => at(x, y, p("M-5 0Q-2 -40 -8 -66M5 0Q3 -44 9 -70", "none", 2.2) + p("M-5 0Q-2 -40 -8 -66H9Q3 -44 5 0Z", "#8B6A4E", 0) + `<path d="M-46 -76Q-64 -98 -40 -112Q-40 -140 -10 -138Q8 -154 30 -138Q58 -136 54 -108Q70 -88 44 -76Q20 -64 0 -72Q-26 -62 -46 -76Z" fill="${LEAF}" stroke="${INK}" stroke-width="2.2"/><path d="M-28 -96q10 -8 18 0M4 -112q10 -8 20 0M16 -88q10 -7 18 0" fill="none" stroke="${INK}" stroke-width="1.4" opacity=".5"/>`, k);
const bench = (x, y, w = 92) => p(`M${x} ${y - 34}h${w}`, "none", 5) + p(`M${x + 9} ${y - 32}v32M${x + w - 9} ${y - 32}v32`, "none", 2.4);
const fan = (x, y) => dot(x, y - 58, 15, PAPER, 2) + p(`M${x} ${y - 58}l0 -12M${x} ${y - 58}l10 7M${x} ${y - 58}l-10 7M${x} ${y - 43}V${y - 4}M${x - 11} ${y - 2}h22`, "none", 2);
const pole = (x, y, h) => p(`M${x} ${y}V${y - h}M${x - 17} ${y - h + 12}h34`, "none", 2.6);
const sun = (x, y, r = 24, cls = "") => `<circle${cls ? ` class="${cls}"` : ""} cx="${x}" cy="${y}" r="${r}" fill="${OR}"/>`;

// market front: a shop below with a sewn awning, an occupied room above
function shop(x, y, w = 300) {
  const f2 = y - 176, top = y - 306; let s = "";
  s += box(x, top + 20, w, y - top - 20, WALL) + p(`M${x - 14} ${top + 22}L${x + 8} ${top}H${x + w - 8}L${x + w + 14} ${top + 22}Z`, "#D9CDBB") + Array.from({ length: 9 }, (_, i) => `<path d="M${r1(x + 16 + i * (w - 32) / 8)} ${top + 1}L${r1(x + 4 + i * (w - 8) / 8)} ${top + 21}" stroke="${INK}" stroke-width="1" opacity=".5"/>`).join("");
  // the room over the shop: open shutters, someone at a sewing machine, a fan
  s += box(x + 34, top + 44, 116, 74, "#D8C6AC") + box(x + 18, top + 44, 16, 74, COOL, 1.8) + box(x + 150, top + 44, 16, 74, COOL, 1.8) + `<path d="M${x + 18} ${top + 58}h16m-16 12h16m-16 12h16m-16 12h16m-16 12h16M${x + 150} ${top + 58}h16m-16 12h16m-16 12h16m-16 12h16m-16 12h16" stroke="${INK}" stroke-width="1"/>`;
  s += `<g transform="translate(${x + 72} ${top + 118})">` + p("M-13 0Q-13 -31 0 -33Q13 -31 14 0Z", WARM) + limb([[8, -22], [24, -14], [34, -13]], SKIN[1], 4.4) + head(1, -44, SKIN[1], "bun") + "</g>" + p(`M${x + 92} ${top + 118}v-10h44v10M${x + 100} ${top + 108}v-16h26v16M${x + 108} ${top + 92}v-6`, PAPER, 1.9) + p(`M${x + 30} ${top + 118}h124`, "none", 3);
  s += box(x + 196, top + 48, 62, 68, SHADE) + p(`M${x + 227} ${top + 48}v68M${x + 196} ${top + 82}h62`, "none", 1.8) + p(`M${x + 200} ${top + 126}h54M${x + 204} ${top + 126}l4 -10h46l-4 10`, "none", 1.6);
  // shopfront
  s += box(x + 14, f2 + 26, w - 28, 150, "#4A5560") + `<path d="M${x + 30} ${f2 + 74}h${w - 60}M${x + 30} ${f2 + 104}h70" stroke="${PAPER}" stroke-width="1.6" opacity=".5"/>` + [40, 58, 76, 210, 228, 246].map((d, i) => box(x + d, f2 + 60, 11, 14, i % 2 ? GOLD : WARM, 1.4)).join("");
  return s;
}
function awning(x, y, w) { // front lip at 140 above the ground, sewn strips, one open seam (the brief detail)
  const t = y - 178, b = y - 142, n = 9, k = w / n; let s = "";
  for (let i = 0; i < n; i++) s += `<path d="M${r1(x + 14 + i * (w - 28) / n)} ${t}H${r1(x + 14 + (i + 1) * (w - 28) / n)}L${r1(x + (i + 1) * k)} ${b}q${r1(-k / 2)} 13 ${r1(-k)} 0Z" fill="${i % 2 ? PAPER : GOLD}" stroke="${INK}" stroke-width="2"/>`;
  return s + `<path d="M${r1(x + 6.4 * k)} ${t + 9}l4 5l-3 5l5 5" stroke="${INK}" stroke-width="1.6" fill="none"/>` + p(`M${x + 6} ${b + 5}V${y}M${x + w - 6} ${b + 5}V${y}`, "none", 2.4);
}
const stall = (x, y) => box(x, y - 44, 178, 44, SAND) + p(`M${x} ${y - 34}h178`, "none", 1.6) + crate(x + 8, y - 44, 44, 16, OR) + crate(x + 62, y - 44, 44, 16, LEAF) + scale(x + 146, y - 44);
function shelter(x0, x1, y, h) { // the roof keeps the curve of a shared canopy; the mark itself is not drawn here
  const t = y - h, m = (x0 + x1) / 2;
  return p(`M${x0 + 26} ${t + 8}V${y}M${x1 - 26} ${t + 8}V${y}`, "none", 4) + p(`M${x0} ${t + 10}Q${m} ${t - 24} ${x1} ${t + 10}L${x1 - 3} ${t + 21}Q${m} ${t - 11} ${x0 + 3} ${t + 21}Z`, OR) + box(x1 - 22, t + 40, 44, 30, PAPER) + p(`M${x1 - 14} ${t + 50}h28M${x1 - 14} ${t + 59}h18`, "none", 1.6);
}
function clinic(x, y) {
  let s = box(x, y - 232, 336, 232, PAPER) + box(x - 8, y - 246, 352, 16, "#D9CDBB");
  s += box(x + 28, y - 214, 40, 40, GREEN) + `<path d="M${x + 48} ${y - 205}v22M${x + 37} ${y - 194}h22" stroke="${PAPER}" stroke-width="7" stroke-linecap="butt"/>` + `<path d="M${x + 84} ${y - 202}h110M${x + 84} ${y - 188}h72" stroke="${INK}" stroke-width="5" opacity=".28"/>`;
  s += box(x + 116, y - 142, 84, 142, "#4A5560") + p(`M${x + 158} ${y - 142}V${y}`, "none", 1.8) + dot(x + 151, y - 70, 2, PAPER, 0) + dot(x + 165, y - 70, 2, PAPER, 0);
  s += box(x + 232, y - 140, 74, 58, SHADE) + p(`M${x + 269} ${y - 140}v58M${x + 232} ${y - 112}h74`, "none", 1.8) + box(x + 28, y - 140, 56, 58, SHADE) + p(`M${x + 56} ${y - 140}v58`, "none", 1.8);
  return s;
}
const far = (w, y) => `<path d="M0 ${y}V${y - 150}h64v-34h52v66h70v-96h22v-18h40v18h24v88h92v-40h84v70h60v-128h70v26h40v84h96v-52h110v40h70v-94h30v-24h18v24h36v112h88v-52h104v74h60v-110h70v60h72v-40h${w}V${y}Z" fill="#E9DCC8"/>`;

// ---- the street ----
// hour: 9, 12, 15 or "all" (every hour's shadow, shown by the page's own control). fix: draw the proposal (a side screen).
const G = { y: 402, feet: 446, s0: 424, s1: 470, roof: 190, lip: 142, shelter: [606, 866], awning: [10, 262], queue: [448, 498, 550, 598], screen: 424 };
function shades(hour, fix) {
  const a = [roofShade(...G.shelter, G.roof, hour), roofShade(...G.awning, G.lip * .92, hour)];
  if (fix) a.push(screenShade(G.screen, 158, hour)); return a;
}
const personCls = x => "cs-essay__p" + [9, 12, 15].filter(h => inShade(x, shades(h))).map(h => ` is-s${h}`).join("");
function tone(x, hour, fix) { return hour === "all" ? { cls: personCls(x) } : { top: inShade(x, shades(hour, fix)) ? COOL : WARM }; }
function queue(hour, fix, y = G.feet, off = 0) {
  const [a, b, c, d] = G.queue, T = x => tone(x, hour, fix);
  return at(a + off, y, person({ ...T(a), skin: 2, wear: "sari", hair: "bun", right: [[20, -78], [12, -60]], extra: bag(16, -56) }))
    + at(b + off, y, person({ ...T(b), skin: 0, hair: "cap", low: "#46525E", left: [[-20, -84], [-8, -106]], right: [[18, -74], [16, -54]] }))
    + at(b + 25 + off, y + 8, child({ ...T(b + 25), skin: 0, low: "#46525E", left: [[-17, -84], [-24, -100]] }))
    + at(c + off, y, person({ ...T(c), skin: 1, wear: "kurta", low: PAPER, right: [[21, -78], [23, -58]], extra: `<path d="M23 -58V-1" stroke="${INK}" stroke-width="3"/>`, hair: "grey" }), .97)
    + at(d + off, y, person({ ...T(d), skin: 3, wear: "lungi", low: "#6C7A74", left: [[-18, -78], [-4, -68]], right: [[18, -78], [4, -66]] }));
}
const screenDraw = y => p(`M${G.screen - 16} ${y + 14}V${y - 150}M${G.screen + 14} ${y - 26}V${y - 178}`, "none", 3.4) + `<path d="M${G.screen - 16} ${y - 146}L${G.screen + 14} ${y - 174}V${y - 44}L${G.screen - 16} ${y - 14}Z" fill="${GREEN}" stroke="${INK}" stroke-width="2.2"/><path d="M${G.screen - 6} ${y - 154}V${y - 26}M${G.screen + 4} ${y - 164}V${y - 36}" stroke="${PAPER}" stroke-width="1.3" opacity=".55"/>`;
function groundShade(hour, fix) {
  if (hour !== "all") return shades(hour, fix).map(q => patch(q, G.s0, G.s1)).join("");
  return shades(15).map((q, i) => patch(q, G.s0, G.s1, `cs-essay__cast cs-essay__cast--${i ? "awning" : "roof"}`)).join("");
}
// how far each shadow and the sun move from three in the afternoon, for the page's own control (read by the builder)
const MOVES = Object.fromEntries([9, 12].map(h => [h, { roof: r1(shift(G.roof, h) - shift(G.roof, 15)), awning: r1(shift(G.lip * .92, h) - shift(G.lip * .92, 15)) }]));
function street(hour = "all") {
  const W = 1440, H = 500, y = G.y; let s = `<path d="M0 0H${W}V${y}H0Z" fill="${SKY}"/>` + far(400, y);
  s += sun(420, 74, 26, "cs-essay__sun");
  s += `<path d="M330 128Q640 168 900 116T1440 132" fill="none" stroke="${INK}" stroke-width="1.4"/>` + pole(330, y, 290) + pole(900, y, 300);
  s += `<path d="M0 ${y}H${W}V${H}H0Z" fill="${SAND}"/><path d="M0 ${y}H${W}" stroke="${INK}" stroke-width="2.2"/><path d="M0 484H${W}" stroke="${INK}" stroke-width="1.4" opacity=".35"/>`;
  s += shop(-6, y) + clinic(1052, y) + groundShade(hour);
  s += at(126, y + 12, person({ top: COOL, skin: 1, wear: "sari", hair: "scarf", right: [[22, -76], [34, -66]] })) + stall(28, y + 32) + awning(G.awning[0], y + 24, G.awning[1] - G.awning[0]);
  s += at(250, G.feet + 6, person({ ...tone(250, hour), skin: 3, hair: "short", low: "#46525E", left: [[-20, -78], [-30, -66]], extra: bag(17, -54) }));
  s += shelter(G.shelter[0], G.shelter[1], G.feet - 8, G.roof) + bench(696, G.feet) + at(738, G.feet, seated({ ...tone(738, hour), skin: 1, hair: "bun", low: "#7A5B49" }));
  s += queue(hour, false) + tap(958, G.feet - 4) + pot(985, G.feet + 2) + pot(1010, G.feet + 6, "#8E9AA2");
  s += p(`M1168 ${y}l-46 26h176l-46 -26Z`, "#D9CDBB") + at(1150, G.feet + 6, person({ ...tone(1150, hour), skin: 2, wear: "sari", hair: "grey", right: [[20, -78], [24, -60]], extra: `<path d="M24 -60V-1" stroke="${INK}" stroke-width="3"/>` }), .96) + at(1206, G.feet + 6, person({ ...tone(1206, hour), skin: 0, wear: "kurta", low: PAPER, hair: "scarf", left: [[-14, -76], [2, -72]], right: [[17, -74], [0, -66]], extra: `<g transform="translate(0 -72)">${p("M-9 4Q-10 -8 0 -9Q12 -8 11 5Q0 10 -9 4Z", PAPER, 1.9)}<circle cx="-6" cy="-7" r="5" fill="${SKIN[0]}" stroke="${INK}" stroke-width="1.7"/></g>` })) + tree(1412, y + 22, 1.12);
  return svg(W, H, s, "cs-essay__street cs-essay__street--wide");
}
// phones: the same people and roof, composed for a tall frame: the shelter and its queue, with the awning's edge at the left
function streetTall(hour = "all") {
  const W = 390, H = 316, k = .84, ox = 412, oy = 122; const y = G.y;
  let s = `<path d="M0 0H1440V${y}H0Z" fill="${SKY}"/>` + at(-150, 0, far(900, y));
  s += sun(486, 176, 22, "cs-essay__sun cs-essay__sun--tall");
  s += `<path d="M0 ${y}H1440V600H0Z" fill="${SAND}"/><path d="M0 ${y}H1440" stroke="${INK}" stroke-width="2.2"/>` + groundShade(hour);
  s += shelter(G.shelter[0], G.shelter[1], G.feet - 8, G.roof) + bench(696, G.feet) + at(738, G.feet, seated({ ...tone(738, hour), skin: 1, hair: "bun", low: "#7A5B49" })) + queue(hour, false);
  return svg(W, H, `<g transform="scale(${k}) translate(${-ox} ${-oy})">${s}</g>`, "cs-essay__street cs-essay__street--tall");
}
// closing pair: same viewpoint, same hour, before and with one proposal
function corner(fix) {
  const W = 640, H = 420, y = G.y; let s = `<path d="M0 0H1440V${y}H0Z" fill="${SKY}"/>` + far(400, y) + sun(470, 150, 24) + `<path d="M0 ${y}H1440V560H0Z" fill="${SAND}"/><path d="M0 ${y}H1440" stroke="${INK}" stroke-width="2.2"/>` + pole(900, y, 300);
  s += groundShade(15, fix) + (fix ? screenDraw(G.feet - 4) : "") + shelter(G.shelter[0], G.shelter[1], G.feet - 8, G.roof) + bench(696, G.feet) + at(738, G.feet, seated({ ...tone(738, 15, fix), skin: 1, hair: "bun", low: "#7A5B49" })) + queue(15, fix) + tap(958, G.feet - 4) + pot(985, G.feet + 2);
  return svg(W, H, `<g transform="translate(-362 -92)">${s}</g>`);
}
// ---- four moments of one day, one ground line (y 236 of 260) ----
const DW = 320, DH = 260;
function room() { // 02:00 a tin-roofed room that never cools
  let s = `<path d="M0 0H${DW}V${DH}H0Z" fill="${NIGHT}"/><path d="M262 34a17 17 0 1 0 13 28a14 14 0 0 1 -13 -28Z" fill="${LAMP}"/>`;
  s += box(38, 92, 236, 144, "#4B4A4E") + p("M22 96L52 66H262L290 96Z", OR) + Array.from({ length: 10 }, (_, i) => `<path d="M${62 + i * 22} 67L${44 + i * 25} 95" stroke="${INK}" stroke-width="1.3" opacity=".6"/>`).join("");
  s += [92, 150, 208].map(x => `<path d="M${x} 106q-6 8 0 16t0 16" fill="none" stroke="${OR}" stroke-width="2.6"/>`).join("");
  s += box(214, 128, 38, 42, NIGHT) + p("M233 128v42", "none", 1.6) + box(56, 210, 150, 12, SAND) + p("M64 222v14M198 222v14", "none", 2.6);
  s += `<g transform="translate(104 210)">` + p("M-2 0Q0 -34 14 -38Q30 -36 32 0Z", WARM) + p("M26 0Q36 -26 58 -24Q74 -18 92 -4V0Z", "#7D8B96") + limb([[14, -30], [2, -20], [8, -44]], SKIN[1], 4.8) + head(13, -48, SKIN[1], "bun") + "</g>" + `<path d="M0 236H${DW}V${DH}H0Z" fill="#1A2531"/><path d="M0 236H${DW}" stroke="${PAPER}" stroke-width="1.6" opacity=".5"/>`;
  return svg(DW, DH, s);
}
function rider() { // 13:00 no shade on the road; the only strip of it is across the lane
  let s = `<path d="M0 0H${DW}V${DH}H0Z" fill="${SKY}"/>` + sun(196, 34, 22) + `<path d="M0 214V128h42v-30h38v52h40V214ZM214 214V110h34V82h40v30h32V214Z" fill="#E9DCC8"/><path d="M0 214H${DW}V${DH}H0Z" fill="#DCCBB2"/><path d="M0 214H${DW}" stroke="${INK}" stroke-width="2"/><path d="M12 248h34M76 248h34M140 248h34M204 248h34M268 248h34" stroke="${PAPER}" stroke-width="3"/>`;
  s += `<path d="M262 214h58v9h-64Z" fill="${SHADE}"/>`;
  s += `<path d="M96 239h132" stroke="${SHADE}" stroke-width="7"/>` + dot(110, 220, 19, INK, 0) + dot(110, 220, 10, LINE, 1.6) + dot(214, 220, 19, INK, 0) + dot(214, 220, 10, LINE, 1.6);
  s += p("M110 220L122 190H168L180 206H196L206 172H190", "none", 5) + p("M116 196Q116 184 130 184H172L180 208H140Q118 208 116 196Z", OR) + p("M206 172L214 220", "none", 5) + box(88, 142, 46, 42, GREEN) + p("M88 156h46", "none", 1.6);
  s += p("M150 182L176 178L184 206L172 210L164 194H146Z", "#46525E") + `<path d="M142 184Q138 150 154 138L170 142Q176 160 168 184Z" fill="${WARM}" stroke="${INK}" stroke-width="2.2"/>` + limb([[164, 146], [182, 162], [196, 172]], SKIN[0]) + dot(166, 124, 10, SKIN[0]) + p("M154 124Q154 110 167 110Q180 111 179 122L166 121Z", PAPER);
  return svg(DW, DH, s);
}
function ward() { // 15:00 the district clinic as the grid gives way
  let s = `<path d="M0 0H${DW}V${DH}H0Z" fill="#E7DBC8"/>` + box(14, 24, 292, 212, "#D9CDBB", 2.2) + box(40, 52, 74, 66, "#F7E7C6") + p("M77 52v66M40 85h74", "none", 1.8) + sun(94, 72, 11);
  s += p("M210 24v22", "none", 2.4) + p("M210 48Q184 40 160 48Q186 56 210 48Q236 40 260 48Q234 56 210 48Z", PAPER, 2) + dot(210, 48, 5, INK, 0);
  s += box(250, 74, 38, 52, PAPER) + p("M269 82l-8 18h14l-8 18", "none", 2.4).replace(INK, OR) + p("M254 134l30 -68", "none", 2.6).replace(INK, OR);
  s += box(30, 188, 96, 9, PAPER) + p("M36 197v39M120 197v39M30 188v-22", "none", 2.6) + `<g transform="translate(50 188)">` + dot(0, -10, 9, SKIN[3]) + `<path d="M-9 -12Q-8 -22 2 -20Q0 -14 -9 -12Z" fill="#CFC8BE" stroke="${INK}" stroke-width="1.4"/>` + p("M10 0Q12 -18 30 -17L68 -9V0Z", WARM) + "</g>";
  s += at(156, 236, person({ top: PAPER, skin: 1, hair: "bun", low: PAPER, left: [[-24, -78], [-40, -70]], right: [[18, -74], [14, -56]] })) + at(214, 236, seated({ top: WARM, skin: 2, arm: [[14, -66], [6, -84]] })) + p("M200 202h40M204 202v34M238 202v34", "none", 2.6) + at(276, 236, seated({ top: WARM, skin: 0, wear: "sari", hair: "scarf", low: "#8C5B4A" })) + p("M262 202h36M264 202v34M296 202v34", "none", 2.6);
  s += `<path d="M0 236H${DW}V${DH}H0Z" fill="${SAND}"/><path d="M0 236H${DW}" stroke="${INK}" stroke-width="2"/>`;
  return svg(DW, DH, s);
}
function vendor() { // 18:00 the bill arrives
  let s = `<path d="M0 0H${DW}V${DH}H0Z" fill="#EDC9A6"/><circle cx="52" cy="214" r="30" fill="${OR}"/><path d="M0 214V150h46v-24h34v40h56v-54h40v70h60v-36h44v-30h40V214Z" fill="#D9A983"/><path d="M0 214H${DW}V${DH}H0Z" fill="#B98F70"/><path d="M0 214H${DW}" stroke="${INK}" stroke-width="2"/><path d="M96 236H320L300 252H84Z" fill="${SHADE}"/>`;
  s += p("M112 84L128 62H268L284 84Z", GOLD) + p("M124 84V236M272 84V236", "none", 3) + box(110, 178, 176, 48, SAND) + p("M110 190h176", "none", 1.6) + dot(130, 228, 13, INK, 0) + dot(130, 228, 5, LINE, 0) + dot(266, 228, 13, INK, 0) + dot(266, 228, 5, LINE, 0);
  s += `<g transform="translate(190 236)">` + `<path d="M-13 -58L-12 -96Q0 -103 12 -96L13 -58Z" fill="${WARM}" stroke="${INK}" stroke-width="2.2"/>` + limb([[-10, -92], [-22, -76], [-8, -72]], SKIN[1]) + limb([[10, -92], [22, -78], [10, -74]], SKIN[1]) + `<path d="M-3.4 -104V-97H3.4V-104" fill="${SKIN[1]}" stroke="${INK}" stroke-width="1.8"/>` + head(0, -112, SKIN[1], "scarf") + p("M-11 -88h22v24l-4 -3l-4 3l-4 -3l-4 3l-6 -3Z", PAPER, 1.8) + `<path d="M-6 -81h12M-6 -75h9" stroke="${INK}" stroke-width="1.4"/></g>`;
  s += crate(118, 178, 40, 15, "#8D7B5C") + crate(236, 178, 40, 15, "#8D7B5C") + p("M262 92v18", "none", 1.6) + `<circle cx="262" cy="116" r="6.5" fill="${LAMP}" stroke="${INK}" stroke-width="1.8"/>`;
  return svg(DW, DH, s);
}
// ---- a room cut open: four heats, numbered where each one is ----
const marker = (x, y, n) => `<circle cx="${x}" cy="${y}" r="17" fill="${INK}" stroke="${PAPER}" stroke-width="3"/><text x="${x}" y="${y + 6}" text-anchor="middle" font-family="'Hanken Grotesk',Arial,sans-serif" font-weight="800" font-size="17" fill="${PAPER}">${n}</text>`;
function home() {
  const W = 760, H = 520, y = 452; let s = `<path d="M0 0H${W}V${H}H0Z" fill="${SKY}"/>` + `<g transform="translate(0 50)">${far(0, 402)}</g>` + sun(92, 84, 34);
  s += `<path d="M0 ${y}H${W}V${H}H0Z" fill="${SAND}"/><path d="M0 ${y}H${W}" stroke="${INK}" stroke-width="2.2"/>`;
  // sun lines stop at the roof
  s += [0, 1, 2].map(i => `<path d="M${150 + i * 74} ${70 + i * 4}L${206 + i * 82} ${122 + i * 2}" stroke="${OR}" stroke-width="3" stroke-dasharray="2 11" fill="none"/>`).join("");
  s += box(180, 176, 440, y - 176, "#EBDCC6") + `<path d="M180 176H620V${y}H180Z" fill="none" stroke="${INK}" stroke-width="7"/>`;
  s += `<path d="M150 172L196 128H606L652 172Z" fill="${OR}" stroke="${INK}" stroke-width="2.6"/>` + Array.from({ length: 17 }, (_, i) => `<path d="M${208 + i * 24.4} 129L${r1(166 + i * 29.6)} 171" stroke="${INK}" stroke-width="1.3" opacity=".55"/>`).join("");
  // radiant heat: down from the ceiling on to people
  s += [236, 300, 364, 428, 492, 556].map((x, i) => `<path d="M${x} 190v${i % 2 ? 62 : 46}m-6 -9l6 9l6 -9" stroke="${OR}" stroke-width="3" fill="none"/>`).join("");
  s += box(176, 262, 10, 78, SKY) + p("M176 262h-12M176 340h-12", "none", 2.2) + `<path d="M612 276h16v176h-16Z" fill="#8B6A4E" stroke="${INK}" stroke-width="2.2"/>`;
  // the room: a bed platform, a cooking stove, a fan, water, one older woman seated, a child, someone at work on the floor
  s += box(214, 404, 170, 14, PAPER) + p("M224 418v34M374 418v34", "none", 3) + p("M218 404q22 -14 46 0Z", COOL, 2) + at(316, 438, seated({ top: WARM, skin: 2, hair: "grey", low: "#8C5B4A", arm: [[14, -66], [22, -84]], extra: p("M22 -84l-5 -20q14 -9 21 3Z", GOLD, 1.8) }), 1);
  s += fan(420, y) + `<g transform="translate(486 ${y})">` + p("M-26 0Q-26 -14 -6 -16L-9 -50Q0 -57 11 -50L14 -16Q34 -14 36 0Z", WARM) + limb([[9, -46], [22, -30], [34, -26]], SKIN[0]) + head(1, -66, SKIN[0], "bun") + "</g>" + p(`M516 ${y}v-14h34v14M522 ${y - 14}v-8h22v8`, SHADE, 2) + p(`M524 ${y - 26}q-5 -8 0 -15t0 -14M540 ${y - 26}q-5 -8 0 -15t0 -14`, "none", 2);
  s += pot(580, y) + at(120, y, child({ top: WARM, skin: 1, low: "#46525E", right: [[20, -84], [26, -104]] })) + tree(704, y, 1);
  s += marker(60, 176, 1) + marker(566, 150, 2) + marker(332, 268, 3) + marker(556, 330, 4);
  return svg(W, H, s);
}
const call = () => svg(460, 330, `<path d="M0 0H460V330H0Z" fill="${SKY}"/><g transform="translate(-1040 -146)"><path d="M0 402H1700V600H0Z" fill="${SAND}"/><path d="M0 402H1700" stroke="${INK}" stroke-width="2.2"/>` + clinic(1052, 402) + tree(1402, 418, 1.36) + patch([1330, 1500], 424, 472) + at(1210, 420, person({ top: PAPER, skin: 1, hair: "bun", low: PAPER, left: [[-18, -76], [-15, -58]], right: [[22, -84], [12, -104]], extra: p("M-22 -66h14v18h-14Z", GOLD, 1.8) }))
  + p("M1232 312q14 -5 26 2M1232 303q18 -10 36 -3", "none", 2.4).replace(INK, OR) + bench(1336, 446, 96) + at(1364, 446, seated({ top: COOL, skin: 2, hair: "grey", low: "#8C5B4A" })) + at(1408, 446, seated({ top: COOL, skin: 0, hair: "scarf" })) + at(1096, 456, person({ top: WARM, skin: 3, wear: "lungi", low: "#6C7A74" })) + "</g>");

// ---- the way into each of the three simulations: a home at night, a city's lines, a week of pay ----
const WW = 440, WH = 220;
function wayNight() { // one lit window in a dark row of roofs
  let s = `<path d="M0 0H${WW}V${WH}H0Z" fill="${NIGHT}"/><path d="M382 30a19 19 0 1 0 15 32a16 16 0 0 1 -15 -32Z" fill="${LAMP}"/><path d="M0 190V112h40v-24h50v40h36v-60h58v52h30v-34h64v46h50v-26h60v84Z" fill="#2B3B4C"/>`;
  s += box(136, 84, 190, 106, "#3A4652") + p("M118 88L146 60H316L344 88Z", OR) + Array.from({ length: 8 }, (_, i) => `<path d="M${158 + i * 21} 61L${142 + i * 25} 87" stroke="${INK}" stroke-width="1.3" opacity=".6"/>`).join("");
  s += box(158, 108, 92, 66, LAMP) + `<g transform="translate(196 174)">` + p("M-15 0Q-15 -26 0 -28Q15 -26 16 0Z", WARM) + limb([[9, -20], [22, -30], [18, -44]], SKIN[2], 4.4) + p("M18 -44l-7 -16q13 -8 20 4Z", PAPER, 1.6) + head(1, -38, SKIN[2], "grey") + "</g>" + p("M204 108v66", "none", 1.6, ' opacity=".35"') + box(272, 118, 34, 72, "#5A4636");
  return svg(WW, WH, s + `<path d="M0 190H${WW}V${WH}H0Z" fill="#1A2531"/><path d="M0 190H${WW}" stroke="${PAPER}" stroke-width="1.6" opacity=".5"/>`);
}
function wayCity() { // power, water and a clinic on one line
  let s = `<path d="M0 0H${WW}V${WH}H0Z" fill="${SKY}"/>` + sun(52, 46, 20) + `<path d="M0 190V136h58v-26h40v54h60V92h46v44h70v-56h40v70h66v-34h60v74Z" fill="#E9DCC8"/>`;
  s += p("M84 190L100 58H112L128 190M92 128H120M96 92H116M78 72H134M82 88H130M100 58L106 44L112 58M92 128L122 152M120 128L90 152", "none", 2.4) + `<path d="M134 72Q206 112 262 78M134 72" fill="none" stroke="${INK}" stroke-width="1.6"/>`;
  s += p("M196 190L204 118M248 190L240 118M200 156H244M202 138L246 176M242 138L198 176", "none", 2.4) + p("M190 84Q222 66 254 84V118Q222 130 190 118Z", COOL) + p("M190 84Q222 98 254 84", "none", 1.6);
  s += box(296, 112, 122, 78, PAPER) + box(290, 104, 134, 10, "#D9CDBB") + box(308, 124, 24, 24, GREEN, 1.8) + `<path d="M320 129v14M313 136h14" stroke="${PAPER}" stroke-width="4.5"/>` + box(346, 136, 30, 54, SHADE) + box(388, 130, 20, 22, SHADE, 1.8) + p("M228 120V104", "none", 0);
  s += `<path d="M254 100Q276 100 290 108" fill="none" stroke="${INK}" stroke-width="1.6"/><path d="M272 78l-9 17h13l-8 16" fill="none" stroke="${OR}" stroke-width="3"/>`;
  return svg(WW, WH, s + `<path d="M0 190H${WW}V${WH}H0Z" fill="${SAND}"/><path d="M0 190H${WW}" stroke="${INK}" stroke-width="2"/>`);
}
function wayWeek() { // seven suns, some days' pay missing
  let s = `<path d="M0 0H${WW}V${WH}H0Z" fill="#F0D9BD"/>`;
  s += Array.from({ length: 7 }, (_, i) => { const x = 34 + i * 62, out = i === 3 || i === 4; return sun(x, 40, [12, 14, 17, 21, 21, 17, 13][i]) + (out ? `<circle cx="${x}" cy="82" r="9" fill="none" stroke="${INK}" stroke-width="1.8" stroke-dasharray="3 4"/>` : dot(x, 82, 9, GOLD, 1.8) + `<path d="M${x - 3} 82h6" stroke="${INK}" stroke-width="1.6"/>`); }).join("");
  s += `<path d="M0 190H${WW}V${WH}H0Z" fill="#DCC1A0"/><path d="M0 190H${WW}" stroke="${INK}" stroke-width="2"/>`;
  s += `<g transform="translate(150 190) scale(.82)">` + person({ top: WARM, skin: 0, wear: "lungi", low: "#5B6673", left: [[-22, -104], [-16, -128]], right: [[22, -104], [16, -128]] }) + p("M-30 -126h60v-26h-60Z", SAND) + p("M-30 -139h60", "none", 1.5) + "</g>" + box(244, 158, 40, 32, SAND) + p("M244 174h40", "none", 1.5) + box(286, 158, 40, 32, SAND) + p("M286 174h40", "none", 1.5) + box(264, 126, 40, 32, SAND) + p("M264 142h40", "none", 1.5);
  return svg(WW, WH, s);
}
module.exports = { wayNight, wayCity, wayWeek, street, streetTall, corner, room, rider, ward, vendor, home, call, MOVES, HOURS, shift, roofShade, screenShade, inShade, shades, G, SHADE };
