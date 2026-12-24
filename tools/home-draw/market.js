/* Common Shade: the market stall on the homepage's Heat Finance Lab feature, an original drawing written to
   images/home/market-shade.svg by tools/build-home.js. A cross-section of an ordinary municipal market late in the
   afternoon: one green canopy on visible posts, the vendor, a customer, and a patched corner with its ladder.
   The light is worked out, not decorated: with the sun 35 degrees above the ground, the canopy's shadow lands H/tan(35)
   to one side, so it covers the customer and leaves the vendor in the sun. shade() and people() are exported so
   tools/check-home.js can test that the picture stays true. No words are in the picture; they sit beside it as text. */
"use strict";
const W = 720, H = 420, GROUND = 352, SUN = 35 * Math.PI / 180;
const CAN = { x0: 214, x1: 470, y: 138 };                         // the canopy's edge, its height above the ground
const shift = (GROUND - CAN.y) / Math.tan(SUN);
// is a point in the canopy's shade? (light travels down and to the right)
const shade = (x, y) => { const k = (y - CAN.y) / Math.tan(SUN); return y > CAN.y && x > CAN.x0 + k && x < CAN.x1 + k; };
const people = { vendor: { x: 292, y: 262 }, customer: { x: 530, y: 254 } };   // chest height of each figure

function svg() {
  const INK = "#16202B", GREEN = "#1D6E64", OR = "#F26430", PAPER = "#FAF7F2", SAND = "#F0E4D2", r = Math.round;
  const p = (d, a = "") => `<path d="${d}"${a}/>`, L = `fill="none" stroke="${INK}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"`;
  const s0 = r(CAN.x0 + shift), s1 = r(CAN.x1 + shift);
  // light: parallel rays from the low sun, stopped by the canopy where they meet it
  const rays = []; for (let i = 0; i < 9; i++) { const y0 = -150 + i * 58, x0 = 0; let x1 = (GROUND - y0) / Math.tan(SUN) + x0, y1 = GROUND;
    const yc = CAN.y - 8, xc = (yc - y0) / Math.tan(SUN); if (xc > CAN.x0 && xc < CAN.x1) { x1 = xc; y1 = yc; } if (x1 > W) { y1 = y0 + (W - x0) * Math.tan(SUN); x1 = W; }
    const sx = y0 < 0 ? -y0 / Math.tan(SUN) : 0, sy = Math.max(0, y0); if (y1 > 6) rays.push(`M${r(sx)} ${r(sy)}L${r(x1)} ${r(y1)}`); }
  const scallop = () => { const n = 8, w = (CAN.x1 - CAN.x0) / n; let d = `M${CAN.x0} ${CAN.y}`; for (let i = 0; i < n; i++) d += `q${w / 2} 20 ${w} 0`; return d + `L${CAN.x1 - 34} 84H${CAN.x0 + 34}Z`; };
  // two ordinary people, faceless: head, shirt, arms, legs; warm where the sun reaches, cool where the shade does
  const man = (x, warm, armTo, hat) => `<g>${p(`M${x - 15} 288L${x - 12} 351M${x + 13} 288L${x + 14} 351`, ` ${L} style="stroke-width:9"`)}` +
    p(`M${x - 20} 232q20 -12 40 0l3 62h-46z`, ` fill="${warm ? "#F3B08E" : "#5E8E88"}" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"`) +
    p(`M${x + (armTo > 0 ? 18 : -18)} 238q${armTo * 14} 20 ${armTo * 36} 24`, ` fill="none" stroke="${INK}" stroke-width="7" stroke-linecap="round"`) +
    `<circle cx="${x}" cy="207" r="15" fill="${warm ? "#C98A5E" : "#8A6A52"}" stroke="${INK}" stroke-width="2.4"/>` + (hat ? p(`M${x - 24} 201q24 -30 48 0z`, ` fill="${SAND}" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"`) : p(`M${x - 15} 205q3 -17 17 -16t13 14q-14 -8 -30 2z`, ` fill="${INK}"`)) + `</g>`;
  const fruit = (x, c) => [0, 1, 2, 3, 4].map(i => `<circle cx="${x + 8 + i * 13}" cy="${270 - (i % 2 ? 7 : 0)}" r="7.5" fill="${c}" stroke="${INK}" stroke-width="1.8"/>`).join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">` +
    `<rect width="${W}" height="${H}" fill="${PAPER}"/>` +
    // the market behind: two plain shopfronts, shutters and a wire, kept quiet
    `<g fill="none" stroke="#C9C2B6" stroke-width="2">${p(`M24 ${GROUND}V150H176V${GROUND}M44 ${GROUND}V206H152V${GROUND}M44 224H152M44 242H152M44 260H152M44 278H152M44 296H152M44 314H152M44 332H152M24 180H176M560 ${GROUND}V120H704V${GROUND}M582 ${GROUND}V212H628V${GROUND}M646 206H686V262H646ZM646 234H686M560 176H704M176 118Q360 158 560 104`)}</g>` +
    `<rect y="${GROUND}" width="${W}" height="${H - GROUND}" fill="${SAND}"/>` +
    // the shade in the air and on the ground
    p(`M${CAN.x0} ${CAN.y}H${CAN.x1}L${s1} ${GROUND}H${s0}Z`, ` fill="${INK}" opacity=".10"`) + p(`M${s0} ${GROUND}H${s1}L${s1 + 34} 384H${s0 + 34}Z`, ` fill="${INK}" opacity=".30"`) +
    `<g fill="none" stroke="${OR}" stroke-width="2" opacity=".75">${p(rays.join(""))}</g>` +
    // posts, canopy, and its patched corner
    p(`M${CAN.x0 + 20} 130V${GROUND}M${CAN.x1 - 20} 130V${GROUND}M${CAN.x0 + 20} 164L${CAN.x0 + 54} 142M${CAN.x1 - 20} 164L${CAN.x1 - 54} 142`, ` ${L} style="stroke-width:5"`) +
    p(scallop(), ` fill="${GREEN}" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"`) + p(`M${CAN.x0 + 98} 84L${CAN.x0 + 84} ${CAN.y}M${CAN.x0 + 158} 84L${CAN.x0 + 172} ${CAN.y}`, ` stroke="${PAPER}" stroke-width="2" opacity=".55"`) +
    p(`M${CAN.x1 - 62} 98l30 -3 5 26 -31 4z`, ` fill="${SAND}" stroke="${INK}" stroke-width="2" stroke-dasharray="5 4"`) +
    // the ladder that reaches the patch
    p(`M${CAN.x1 + 4} 132L${CAN.x1 + 40} ${GROUND}M${CAN.x1 - 14} 132L${CAN.x1 + 14} ${GROUND}M${CAN.x1 - 8} 164h20M${CAN.x1 - 4} 198h22M${CAN.x1 + 1} 232h22M${CAN.x1 + 6} 266h22M${CAN.x1 + 10} 300h23M${CAN.x1 + 13} 328h24`, ` fill="none" stroke="${OR}" stroke-width="3.4" stroke-linecap="round"`) +
    man(people.vendor.x, true, 1, true) +
    // the table and what is on it
    p(`M326 280H452V292H326ZM336 292V${GROUND}M442 292V${GROUND}M336 324H442`, ` fill="${PAPER}" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"`) + fruit(330, "#E9B44C") + fruit(392, "#B8401A") +
    man(people.customer.x, false, -1, false) + p(`M${people.customer.x + 20} 262q16 14 12 44h-24q-2 -26 6 -44`, ` fill="${PAPER}" stroke="${INK}" stroke-width="2.2"`) +
    p(`M0 ${GROUND}H${W}`, ` ${L}`) + `</svg>\n`;
}
module.exports = { svg, shade, people, W, H };
