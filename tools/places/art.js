/* Common Shade: one family of place drawings, original and written as small SVG files to images/places/ by
   tools/places/index.js. Same hand as the market stall on the homepage (tools/home-draw/market.js): ink line, flat fills,
   faceless people. Colour carries meaning: orange is heat (rays, a hot roof, warm air), green is protection (a canopy, a
   tree, a cool roof), a warm shirt stands in the sun and a cool shirt in the shade. No words and no numbers are in a
   picture: its caption and its text alternative sit beside it (tools/places/words.js). */
"use strict";
const W = 640, H = 400, G = 336;
const INK = "#16202B", GREEN = "#1D6E64", LEAF = "#3F8A6B", OR = "#F26430", PAPER = "#FAF7F2", SAND = "#F0E4D2", WALL = "#F6EFE6", BACK = "#C9C2B6", WARM = "#F3B08E", COOL = "#5E8E88", GOLD = "#E9B44C", EMBER = "#B8401A", SKIN = ["#C98A5E", "#8A6A52", "#A87350"];
const st = (w = 2.4, c = INK) => ` stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"`;
const p = (d, fill = "none", w = 2.4, c = INK, x = "") => `<path d="${d}" fill="${fill}"${w ? st(w, c) : ""}${x}/>`;
const line = (d, w = 2.4, c = INK, x = "") => p(d, "none", w, c, x);
const rect = (x, y, w, h, fill = PAPER, s = 2.4, c = INK) => p(`M${x} ${y}h${w}v${h}h${-w}z`, fill, s, c);
const circ = (x, y, r, fill = "none", w = 2.4, c = INK) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"${w ? st(w, c) : ""}/>`;
const at = (x, y, k, body) => `<g transform="translate(${x} ${y})${k === 1 ? "" : ` scale(${k})`}">${body}</g>`;
const shade = d => p(d, INK, 0, INK, ' opacity=".12"');
const rays = (x0, y0, n, dx, dy, len, gap = 40) => line(Array.from({ length: n }, (_, i) => `M${x0 + i * gap} ${y0}l${dx * len} ${dy * len}`).join(""), 2, OR, ' opacity=".8"');
const warmAir = (x, y, n = 3, up = 30, gap = 18) => line(Array.from({ length: n }, (_, i) => `M${x + i * gap} ${y}q-7 ${-up / 4} 0 ${-up / 2}t0 ${-up / 2}`).join(""), 2.4, OR);

/* people: feet at 0,0, about 128 high. sun: warm or cool shirt. arms: two end points from the shoulders */
function man({ x, y = G, k = 1, sun = false, skin = 0, hat = "", hair = "short", arms = [[-26, -58], [26, -58]], skirt = false, face = 1, child = false }) {
  const c = sun ? WARM : COOL, [l, r] = arms;
  const legs = skirt ? p("M-19 -62L-24 -6H24L19 -62Z", sun ? "#E9C9A8" : "#38545A") + line("M-9 -6V0M9 -6V0", 6) : line("M-10 -58L-10 0M10 -58L11 0", 8);
  const arm = (sx, e) => line(`M${sx} -104Q${(sx + e[0]) / 2 + (sx < 0 ? -7 : 7)} ${(-104 + e[1]) / 2 + 8} ${e[0]} ${e[1]}`, 6);
  const h = child ? 15 : 14, hy = -131;
  const top = hat === "sun" ? p(`M-23 ${hy - 4}q23 -28 46 0z`, SAND) : hat === "hard" ? p(`M-17 ${hy - 3}q0 -17 17 -17t17 17h5`, GOLD) + line(`M-17 ${hy - 3}H22`) : hat === "scarf" ? p(`M-15 ${hy + 14}q-7 -34 15 -34t15 34q5 14 -3 22h-24q-8 -8 -3 -22z`, sun ? OR : GREEN) + p(`M-8 ${hy}q0 -9 8 -9t8 9q0 11 -8 12q-8 -1 -8 -12z`, SKIN[skin], 1.8)
    : hair === "bun" ? circ(-12 * face, hy - 9, 6.5, INK, 0) + p(`M-14 ${hy}q1 -16 15 -15t13 14q-14 -7 -28 1z`, INK, 0) : hair === "grey" ? p(`M-14 ${hy}q1 -16 15 -15t13 14q-14 -7 -28 1z`, BACK, 1.6) : p(`M-14 ${hy}q1 -16 15 -15t13 14q-14 -7 -28 1z`, INK, 0);
  return at(x, y, k, legs + arm(-16, l) + p("M-18 -110q18 -11 36 0l3 54h-42z", c) + arm(16, r) + circ(0, hy, h, SKIN[skin]) + top);
}
// seated on something 40 high, facing right (face 1) or left (-1)
const sit = ({ x, y = G, k = 1, sun = false, skin = 0, hair = "short", face = 1, arm = [30, -62], hat = "" }) => at(x, y, k, `<g transform="scale(${face} 1)">${line("M-4 -44H26L28 0M2 -44H20L20 0", 8)}${p("M-18 -98q16 -10 32 0l2 56h-34z", sun ? WARM : COOL)}${line(`M12 -90Q${arm[0] - 6} ${arm[1] - 2} ${arm[0]} ${arm[1]}`, 6)}${circ(-1, -119, 14, SKIN[skin])}${hat === "scarf" ? p("M-16 -105q-7 -34 15 -34t15 34q4 12 -4 18h-22q-8 -6 -4 -18z", GREEN) + p("M-6 -119q0 -9 8 -9t7 9q0 11 -7 12q-8 -1 -8 -12z", SKIN[skin], 1.8) : p("M-15 -119q1 -16 15 -15t13 14q-14 -7 -28 1z", hair === "grey" ? BACK : INK, hair === "grey" ? 1.6 : 0) + (hair === "bun" ? circ(-14, -127, 6.5, INK, 0) : "")}</g>`);
const chair = (x, o = {}) => sit({ x, ...o }) + circ(x - 2, G - 22, 22, "none", 3) + circ(x + 32, G - 6, 6, "none", 2.6) + line(`M${x - 24} ${G - 82}V${G - 40}H${x + 24}`, 3);
const tree = (x, k = 1) => at(x, G, k, p("M-7 0Q-3 -52 -9 -92L9 -92Q4 -52 9 0Z", "#8A6A52") + p("M-78 -118q-14 -34 24 -44q6 -38 50 -34q42 -16 58 22q38 8 26 46q-4 24 -40 20q-20 18 -46 8q-26 10 -42 -4q-24 4 -30 -14z", LEAF) + line("M-44 -128q12 -10 24 0M4 -160q12 -10 24 0M20 -122q12 -10 24 0", 2, PAPER, ' opacity=".6"'));
const pot = (x, y = G, k = 1) => at(x, y, k, p("M-9 -38h18v6q18 8 13 24q-4 8 -12 8h-20q-8 0 -12 -8q-5 -16 13 -24z", "#C9764A") + line("M-12 -38H12", 3));
const fan = (x, y) => line(`M${x} ${y - 26}V${y}`) + p(`M${x - 5} ${y}q-34 -9 -42 0q8 9 42 2zM${x + 5} ${y}q34 -9 42 0q-8 9 -42 2z`, GREEN, 2) + circ(x, y + 1, 5, PAPER);
const ground = (fill = SAND) => `<rect y="${G}" width="${W}" height="${H - G}" fill="${fill}"/>`, floor = () => line(`M0 ${G}H${W}`);
const wrap = b => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">${b}</svg>\n`;
const town = d => line(d, 2, BACK);

const A = {};
// a school: a light roof turns the sun away, a fan moves the air, the yard's tree shades the tap
A.school = () => wrap(town(`M22 ${G}V214H86V${G}M22 236H86M38 ${G}V268H66V${G}M556 ${G}V190H628V${G}M572 212h16v22h-16zM598 212h16v22h-16z`) + ground() +
  shade(`M392 ${G}H620L638 364H410Z`) + rays(150, 10, 6, .55, .83, 118, 44) + line(Array.from({ length: 5 }, (_, i) => `M${222 + i * 44} 112l20 -30`).join(""), 2, OR, ' stroke-dasharray="5 5"') +
  rect(112, 150, 270, G - 150, WALL) + p("M96 150L120 112H374L398 150Z", "#FFFFFF") + line("M96 150H398", 5, GREEN) + rect(132, 178, 66, 44, "#DCE8E5") + line("M165 178V222M132 200H198", 2) +
  rect(300, 174, 62, 40, GREEN) + fan(248, 180) + at(200, G, .74, "") +
  [[178, 0], [252, 1], [322, 2]].map(([x, s]) => sit({ x: x - 12, k: .66, skin: s, hair: s === 1 ? "bun" : "short", arm: [34, -64] }) + p(`M${x} ${G - 46}h36v7h-36zM${x + 30} ${G - 39}V${G}`, GOLD, 2)).join("") +
  tree(500, 1.18) + line(`M452 ${G}V${G - 54}h16`, 5) + p(`M462 ${G - 40}q8 8 0 14q-8 -6 0 -14z`, "#7FB2C4", 1.6) + man({ x: 520, k: .72, skin: 1, hair: "bun", skirt: true, arms: [[-44, -66], [22, -56]], child: true }) + man({ x: 574, k: .66, skin: 0, child: true }) + floor());

// a clinic: a number is called inside a shaded waiting place; one person still waits at the door, in the sun
A.clinic = () => wrap(town(`M560 ${G}V170H632V${G}M574 192h18v24h-18zM602 192h18v24h-18zM574 238h18v24h-18z`) + ground() + shade(`M250 ${G}H470L500 366H290Z`) + shade(`M206 152H452L470 ${G}H250Z`) +
  rays(20, 10, 4, .5, .87, 200, 44) + rays(246, 10, 5, .5, .87, 118, 42) +
  rect(24, 178, 126, G - 178, WALL) + p("M14 178H160V160H14Z", PAPER) + rect(96, 232, 40, G - 232, "#DCE8E5") + rect(40, 206, 34, 34, PAPER) + line("M57 213V233M47 223H67", 5, GREEN) +
  p("M196 150L226 116H440L470 150Z", GREEN) + line("M206 150V336M460 150V336", 5) + line("M206 178L236 152M460 178L430 152", 3) +
  rect(302, 160, 58, 28, INK) + line("M316 167V181M325 167h9v7h-9v7h9M343 167h8v14h-8z", 2.2, GOLD) + line("M331 150V160") +
  line("M240 296H372M252 296V336M360 296V336", 5) + sit({ x: 262, skin: 1, hair: "grey", arm: [28, -60] }) + sit({ x: 322, skin: 0, hat: "scarf", arm: [26, -60] }) + chair(406, { skin: 2, arm: [28, -60] }) +
  man({ x: 178, sun: true, skin: 1, arms: [[-22, -60], [22, -58]] }) + pot(520, G, 1.05) + rect(500, G - 8, 42, 8, WALL) + floor());

// a home that is also a workplace: the metal roof heats the room, the shaded and vented side is cooler
A.home = () => wrap(town(`M10 ${G}V232H72V${G}M24 ${G}V270H52V${G}M568 ${G}V204H632V${G}M584 226h30v26h-30z`) + ground() + rays(150, 8, 7, .45, .89, 88, 46) +
  rect(108, 134, 212, G - 134, "#FBE3D6") + rect(320, 134, 200, G - 134, "#E3EDEA") + p("M88 134L112 100H320V134Z", OR) + line("M136 102L122 132M168 102L158 132M200 102L194 132M232 102L230 132M264 102L266 132M296 102L302 132", 2) + p("M320 134V100H520L544 134Z", "#FFFFFF") + line("M320 134H544", 5, GREEN) +
  warmAir(142, 178, 3, 34) + warmAir(268, 178, 2, 34) + line("M320 134V336", 3) +
  p("M206 270H300V278H206ZM216 278V336M290 278V336", PAPER) + p("M232 270v-22h36v-8h10v30z", INK, 1.6) + line("M264 248v18", 3) + p("M276 262h30v26q-8 6 -14 0t-16 0z", "#E9C9A8", 2) + sit({ x: 176, sun: true, skin: 0, hair: "bun", arm: [60, -66] }) + rect(156, G - 40, 40, 6, PAPER) + line("M162 302V336M190 302V336", 3) +
  rect(420, 172, 60, 52, PAPER) + line("M430 172V224M440 172V224M450 172V224M460 172V224M470 172V224", 2) + line("M560 186q-22 -10 -44 0t-44 0M560 206q-22 -10 -44 0t-44 0", 2.4, GREEN) +
  line("M344 306H470M352 306V336M462 306V336", 5) + sit({ x: 372, skin: 1, hair: "grey", arm: [28, -60] }) + sit({ x: 430, skin: 2, k: .8, y: 330, arm: [28, -56] }) + pot(500) + floor());

// a workshop floor: the roof lets warm air out, a fan and water stand beside the sewing line
A.factory = () => wrap(town(`M12 ${G}V244H66V${G}M12 262H66`) + ground() + rays(120, 8, 5, .4, .92, 62, 60) +
  rect(90, 158, 470, G - 158, WALL) + p("M74 158L120 108H250L262 90H388L400 108H530L576 158Z", "#D9D2C6") + rect(268, 92, 114, 16, PAPER) + line("M288 92V108M308 92V108M328 92V108M348 92V108M368 92V108", 2) + warmAir(290, 84, 4, 44, 22) +
  line("M90 158H560") + warmAir(170, 200, 2, 30) + warmAir(470, 200, 2, 30) + fan(326, 194) +
  [140, 276, 412].map((x, i) => p(`M${x + 36} 284h70v8h-70zM${x + 44} 292V336M${x + 98} 292V336`, PAPER) + p(`M${x + 56} 284v-20h26v-7h9v27z`, INK, 1.6) + sit({ x: x + 6, skin: i, hair: i === 1 ? "bun" : "short", hat: i === 2 ? "scarf" : "", arm: [52, -58] }) + line(`M${x - 12} 296H${x + 24}M${x - 8} 296V336M${x + 20} 296V336`, 3)).join("") +
  rect(588, G - 62, 30, 62, "#BFD8DF") + p(`M590 ${G - 62}q13 -26 26 0z`, "#DDEBEF") + line(`M588 ${G - 26}h-8`, 4) + floor());

// a street: trees shade the pavement and the stop; the rider between them stays in the sun
A.street = () => wrap(town(`M8 ${G}V120H98V${G}M24 142h18v24h-18zM60 142h18v24h-18zM24 190h18v24h-18zM60 190h18v24h-18zM536 ${G}V96H632V${G}M552 118h20v26h-20zM594 118h20v26h-20zM552 168h20v26h-20zM594 168h20v26h-20zM98 172Q320 214 536 160`) + ground("#E9E1D4") +
  shade(`M48 ${G}H236L262 372H84Z`) + shade(`M424 ${G}H622L640 372H456Z`) + rays(250, 14, 5, .42, .91, 210, 40) + tree(130, 1.2) +
  man({ x: 196, k: .82, skin: 1, hat: "scarf", skirt: true, arms: [[-24, -56], [30, -66]] }) + man({ x: 236, k: .56, skin: 1, child: true, arms: [[-22, -84], [22, -56]] }) +
  `<g transform="translate(-14 0)">` + circ(308, G - 24, 24, PAPER, 4) + circ(400, G - 24, 24, PAPER, 4) + line(`M308 ${G - 24}L334 ${G - 66}H376L400 ${G - 24}M334 ${G - 66}L352 ${G - 24}H308M376 ${G - 66}l-4 -18h12`, 3.4) + at(336, G - 34, .8, line("M-2 -40L22 -14L16 10M-6 -40L4 -8L22 6", 8) + p("M-22 -92q18 -12 34 -2l4 50h-34z", WARM) + line("M8 -88Q30 -76 46 -62", 6) + circ(-2, -114, 14, SKIN[0]) + p("M-19 -114q0 -18 17 -18t17 18z", EMBER)) + rect(278, G - 118, 34, 38, OR) + "</g>" +
  p("M432 190L452 166H610L630 190Z", GREEN) + line("M446 190V336M616 190V336", 5) + line("M462 298H528M468 298V336M522 298V336", 5) + sit({ x: 486, skin: 2, hair: "grey", arm: [28, -60] }) + chair(570, { skin: 0, hair: "bun", arm: [28, -60] }) + floor());

// one line feeds many things: a pump, a clinic, a cold store and homes hang on the same supply
A.grid = () => wrap(ground() + rays(10, 12, 4, .5, .87, 80, 32) + line(`M46 ${G}L80 84L114 ${G}M58 262H102M64 212H96M70 162H90M58 262L96 212M102 262L64 212M64 212L90 162M96 212L70 162M38 112H122M48 142H112`, 3) +
  line("M122 112Q168 146 204 122M112 142Q160 174 204 148", 2.4) + line(`M206 ${G}V104M188 122H224M188 148H224`, 5) + rect(214, 162, 28, 40, "#D9D2C6") + warmAir(222, 156, 2, 24, 13) +
  line("M224 122Q300 150 346 140T462 132T596 150", 2.4, OR) + line("M290 141L282 252M352 140V204M462 132V190M594 150V232", 2.4, OR) +
  p(`M254 ${G}V276L282 250L310 276V${G}Z`, PAPER) + rect(264, 298, 14, G - 298, INK, 0) + rect(288, 290, 14, 14, GOLD, 2) +
  p("M322 230L366 200L410 230Z", "#FFFFFF") + rect(328, 230, 76, G - 230, WALL) + line("M366 246V274M352 260H380", 5, GREEN) + rect(356, 292, 20, G - 292, "#DCE8E5", 2) +
  p("M424 216L440 190H526L540 216Z", GREEN) + rect(430, 216, 104, G - 216, "#DCE8E5") + line("M482 240V288M462 252L502 276M502 252L462 276", 3, "#4B7F99") + line("M430 306H534", 2) +
  rect(572, 232, 44, 40, "#BFD8DF") + line("M578 272V336M610 272V336", 4) + line("M572 258H560V276", 6) + p("M560 282q7 12 0 20q-7 -8 0 -20z", "#7FB2C4", 1.6) + pot(560, G, .72) + floor());

// a field: hours in the sun, and a tree, water and a rest that are close enough to reach
A.field = () => wrap(line("M0 210Q90 178 190 204T400 196T640 206", 2, BACK) + `<rect y="${G}" width="${W}" height="${H - G}" fill="#E4DDC2"/>` + circ(96, 74, 26, OR, 0) + rays(140, 30, 4, .6, .8, 230, 44) +
  Array.from({ length: 9 }, (_, i) => at(28 + i * 42, G, 1, line("M0 0V-30M0 -8q-12 -4 -14 -18M0 -8q12 -4 14 -18M0 -18q-8 -4 -9 -14M0 -18q8 -4 9 -14", 2.6, LEAF))).join("") + line(`M0 356H${W}M0 378H${W}`, 2, "#CDBF96") +
  man({ x: 150, sun: true, skin: 0, hat: "sun", arms: [[-20, -52], [44, -74]] }) + line(`M218 ${G - 122}L176 ${G - 4}`, 4) + p(`M170 ${G - 10}l18 6l-6 12l-18 -6z`, "#9AA3A8", 2) + man({ x: 292, sun: true, skin: 1, hat: "scarf", skirt: true, arms: [[-34, -40], [34, -40]] }) + p(`M250 ${G - 48}h84l-10 24h-64z`, "#C9964A") +
  shade(`M404 ${G}H626L640 372H430Z`) + tree(516, 1.5) + sit({ x: 440, skin: 2, hair: "grey", arm: [30, -66] }) + p(`M420 ${G - 40}h46v40h-46z`, "#B9A98C", 2) + pot(584) + p(`M476 ${G - 72}h12l-2 14h-8z`, "#BFD8DF", 2) + floor());

// a building site: a net over the slab and a rest stop with water below; the bars above it stay in the sun
A.construction = () => wrap(town(`M588 ${G}V176H640M604 198h14v18h-14zM604 234h14v18h-14z`) + ground() + rays(76, 6, 9, .5, .87, 74, 50) +
  shade(`M330 214L560 214V${G}H330Z`) + p("M112 206H566V220H112Z", "#D9D2C6") + line("M130 220V336M330 220V336M548 220V336", 8) + line("M130 206V150M166 206V160M202 206V150M238 206V160", 3, EMBER) +
  man({ x: 270, y: 206, k: .8, sun: true, skin: 0, hat: "hard", arms: [[-46, -72], [-38, -52]] }) + line("M352 206V128M540 206V128", 5) + p("M338 128Q446 156 554 128L554 112Q446 140 338 112Z", GREEN) + man({ x: 420, y: 206, k: .66, skin: 1, hat: "hard", arms: [[-22, -56], [40, -70]] }) + man({ x: 480, y: 206, k: .66, skin: 2, hat: "hard", arms: [[-40, -70], [22, -56]] }) + rect(438, 164, 24, 5, "#C9964A", 2) +
  line("M150 336V262M186 336V262M150 262H186M150 286H186M150 310H186", 3) + man({ x: 74, sun: true, skin: 1, hat: "scarf", skirt: true, arms: [[-18, -150], [18, -150]] }) + p(`M44 ${G - 158}h60l-9 -20h-42z`, "#9AA3A8") + p(`M216 ${G}v-26h34v26zM256 ${G}v-26h34v26zM236 ${G - 26}v-26h34v26z`, "#D9D2C6") +
  line("M360 298H470M370 298V336M460 298V336", 5) + sit({ x: 384, skin: 0, hat: "", arm: [32, -78] }) + p(`M414 ${G - 90}h11l-2 14h-7z`, "#BFD8DF", 2) + sit({ x: 440, skin: 2, hat: "scarf", arm: [28, -60] }) + rect(494, G - 60, 32, 60, "#7FB2C4") + line(`M494 ${G - 24}h-9`, 4) + floor());

// a brick kiln: heat from the sun above and the fired bricks below; a shelter and water stand off to one side
A.kiln = () => wrap(ground("#E9D3BC") + line("M0 226Q130 200 250 222", 2, BACK) + rays(18, 10, 5, .5, .87, 130, 40) + p("M286 196L300 34H330L344 196Z", "#C9764A") + line("M298 60H332M296 84H334M294 108H336", 2) + p("M306 28q-18 -16 4 -22q28 -4 40 -2", "none", 2.4, BACK) +
  p(`M150 ${G}L176 196H454L480 ${G}Z`, "#D9925F") + line(`M170 226H460M162 262H468M156 298H474M200 196V226M250 196V226M380 196V226M430 196V226M224 226V262M290 226V262M350 226V262M410 226V262M196 262V298M250 262V298M320 262V298M390 262V298M440 262V298`, 2, "#8E4A26") + warmAir(204, 188, 3, 40, 22) + warmAir(374, 188, 4, 40, 22) + p(`M296 ${G}V296q16 -20 32 0V${G}Z`, OR) +
  man({ x: 78, sun: true, skin: 1, hat: "scarf", arms: [[-22, -152], [22, -152]] }) + p(`M46 ${G - 156}h64v-11h-64zM52 ${G - 167}h52v-11h-52z`, "#C9764A", 2) + shade(`M508 214H626L638 ${G}H524Z`) + p("M494 214L516 186H620L638 214Z", GREEN) + line("M510 214V336M626 214V336", 5) + sit({ x: 548, skin: 0, arm: [32, -78] }) + p(`M528 ${G - 40}h42v40h-42z`, "#C9764A", 2) + p(`M578 ${G - 90}h11l-2 14h-7z`, "#BFD8DF", 2) + pot(604, G, .9) + floor());

// cotton's way: the picked field, the gin's dust and bale, the spinning frame, the sewn shirt
A.cotton = () => wrap(ground() + rays(16, 10, 5, .5, .87, 120, 34) + [30, 74, 192].map(x => at(x, G, 1, line("M0 0V-74M0 -24q-16 -6 -20 -26M0 -34q16 -6 20 -26M0 -54q-10 -4 -12 -18", 2.6, LEAF) + [[-20, -54], [20, -64], [-12, -76], [2, -86]].map(([a, b]) => circ(a, b, 8, "#fff", 2)).join(""))).join("") +
  man({ x: 134, sun: true, skin: 1, hat: "scarf", skirt: true, arms: [[-34, -72], [40, -70]] }) + p(`M150 ${G - 62}q30 6 18 60h-24z`, "#fff") +
  p("M236 196L300 160L364 196Z", "#D9D2C6") + rect(244, 196, 112, G - 196, WALL) + rect(268, G - 60, 66, 60, "#fff") + line(`M290 ${G - 60}v60M312 ${G - 60}v60`, 3, "#C9964A") + circ(262, 226, 2, BACK, 2, BACK) + circ(284, 240, 2, BACK, 2, BACK) + circ(308, 222, 2, BACK, 2, BACK) + circ(332, 242, 2, BACK, 2, BACK) + warmAir(290, 152, 2, 30) +
  rect(384, 196, 112, G - 196, WALL) + p("M376 196V172L412 190V172L448 190V172L484 190V172L504 196Z", "#D9D2C6") + [402, 430, 458].map(x => p(`M${x} 252h18l-3 34h-12z`, "#fff", 2) + line(`M${x + 9} 238V300`, 2)).join("") + line("M394 300H486M400 300V336M480 300V336", 4) + line("M411 238Q440 214 467 238", 2, OR) +
  p("M540 214l24 -14q14 14 28 0l24 14l-10 30l-14 -6v70h-28v-70l-14 6z", COOL) + line("M530 336V172H626V336", 4) + line("M578 200v-12q8 -4 4 -14", 2.4) + floor());

// how a payment meant for heat travels: a hot day crosses a line written in the contract, and a message reaches a phone
A.payout = () => wrap(ground() + rect(40, 70, 250, 196, "#fff") + line("M66 236H268M66 236V92", 2.4) + line("M66 142H268", 2.4, OR, ' stroke-dasharray="7 6"') + p("M70 214L100 196L130 204L160 168L190 178L218 112L246 130L264 172", "none", 3.4) + circ(218, 112, 8, OR) + line(`M100 266L84 ${G}M230 266L246 ${G}`, 5) +
  line("M306 150Q356 116 402 156", 3, GREEN) + p("M398 142l12 20l-22 -3z", GREEN, 1.6, GREEN) + p("M334 96h52v32h-52zM334 96l26 18l26 -18", "#fff") +
  man({ x: 452, k: 1.12, skin: 0, hat: "scarf", skirt: true, arms: [[-26, -78], [30, -98]] }) + rect(474, G - 142, 24, 40, INK) + rect(478, G - 136, 16, 26, "#DCE8E5", 1.4) + p("M530 260H624V268H530ZM540 268V336M614 268V336", PAPER) + [544, 566, 588, 610].map((x, i) => circ(x, 252 - (i % 2) * 5, 9, i % 2 ? GOLD : EMBER, 2)).join("") + p("M516 176L534 152H620L636 176Z", GREEN) + line("M528 176V260M626 176V260", 4) + floor());

// what people already know: a courtyard, a lattice, a verandah, thick walls and water kept in clay
A.courtyard = () => wrap(ground() + rays(238, 8, 5, .4, .92, 150, 40) + shade(`M150 176H238V${G}H150Z`) + p(`M40 ${G}V130H150V${G}Z`, "#EBD3B4") + p("M28 130H162V112H28Z", "#D8B98F") + Array.from({ length: 12 }, (_, i) => p(`M${66 + (i % 4) * 16} ${168 + Math.floor(i / 4) * 18}l7 7l-7 7l-7 -7z`, "#5B4A3A", 0)).join("") + rect(54, 158, 72, 62, "none") + line("M170 196q-14 -8 -28 0M170 212q-14 -8 -28 0", 2.4, GREEN) +
  p("M150 176L238 200V190L150 160Z", GREEN) + line("M230 198V336", 5) + p(`M462 ${G}V130H606V${G}Z`, "#EBD3B4") + p("M450 130H618V112H450Z", "#D8B98F") + p(`M510 ${G}V214q24 -30 48 0V${G}Z`, "#5B4A3A") + shade(`M384 196H462V${G}H384Z`) + p("M462 176L376 200V190L462 160Z", GREEN) + line("M386 198V336", 5) +
  line("M166 300H226M172 300V336M220 300V336", 4) + sit({ x: 184, skin: 1, hair: "grey", arm: [28, -60] }) + line(`M262 ${G - 34}H356M268 ${G - 34}V${G}M350 ${G - 34}V${G}`, 5) + [282, 310, 338].map(x => pot(x, G - 37, .92)).join("") + man({ x: 424, skin: 0, hair: "bun", skirt: true, arms: [[-40, -64], [24, -56]] }) + p(`M374 ${G - 74}h16l-3 16h-10z`, "#C9964A", 2) + floor());

// the cooling trap: one room is cooled, its heat is pushed into the lane, and the next home has only a window
A.cooler = () => wrap(ground("#F3DCCB") + rays(150, 8, 7, .45, .89, 80, 50) +
  rect(24, 110, 222, G - 110, "#DCE8EE") + p("M14 110H256V94H14Z", "#D9D2C6") + rect(60, 138, 74, 24, "#fff") + line("M68 154H126", 2) + line("M76 172q-6 10 0 20M96 172q-6 10 0 20M116 172q-6 10 0 20", 2.4, "#4B7F99") + p(`M52 296H190V270q-6 -14 -18 -14H70q-12 0 -18 14z`, "#7FA7B8") + line("M58 296V336M184 296V336", 5) + sit({ x: 104, y: 330, skin: 2, arm: [30, -62] }) + rect(200, 226, 26, G - 226, WALL) +
  rect(246, 176, 46, 40, "#EDEBE6") + circ(268, 196, 14, PAPER, 2) + line("M258 196H278M268 186V206", 2) + warmAir(306, 214, 3, 46, 20) + warmAir(312, 160, 2, 40, 22) + warmAir(300, 300, 3, 40, 20) + man({ x: 366, sun: true, skin: 0, hat: "scarf", skirt: true, arms: [[-24, -54], [18, -126]] }) +
  rect(424, 150, 196, G - 150, "#FBE3D6") + p("M408 150L430 118H616L636 150Z", OR) + line("M458 120L446 148M494 120L488 148M530 120L530 148M566 120L572 148M600 120L608 148", 2) + rect(448, 184, 50, 44, PAPER) + line("M473 184V228", 2) + warmAir(530, 190, 3, 30) + line("M516 300H606M524 300V336M598 300V336", 5) + sit({ x: 540, sun: true, skin: 1, hair: "grey", arm: [30, -86] }) + p(`M566 ${G - 112}q22 -10 24 14q-14 12 -26 2z`, GOLD, 2) + p(`M440 ${G}v-48h40v48z`, "#C9964A", 2) + floor());

// getting to a cool place: a ramp as well as steps, a warning that is seen and heard, a door that opens
A.access = () => wrap(town(`M10 ${G}V206H62V${G}`) + ground() + rays(40, 8, 7, .5, .87, 130, 44) + rect(400, 146, 218, 158, "#E3EDEA") + p("M384 146L408 114H610L634 146Z", GREEN) + rect(384, 304, 250, G - 304, "#D9D2C6") + p(`M206 ${G}L384 304V${G}Z`, "#D9D2C6") + line(`M206 ${G - 34}L384 270M206 ${G - 34}V${G}M294 ${G - 51}V${G - 16}M384 270V304`, 3) +
  rect(420, 196, 60, 108, PAPER) + line("M470 246V262", 4) + fan(556, 172) + line("M506 270H606M514 270V304M598 270V304", 5) + sit({ x: 536, y: 304, k: .9, skin: 0, hat: "scarf", arm: [30, -60] }) + pot(588, 268, .6) +
  at(276, -14, 1, chair(0, { skin: 2, arm: [26, -44] })).replace("<g ", '<g ') + man({ x: 128, sun: true, skin: 1, hair: "grey", arms: [[-22, -58], [32, -62]] }) + line(`M160 ${G - 62}L176 ${G - 2}`, 3, "#fff") + line(`M160 ${G - 62}L176 ${G - 2}`, 2.4) + man({ x: 74, sun: true, skin: 0, hair: "bun", skirt: true, arms: [[-24, -56], [36, -70]] }) +
  p("M178 168V96H262V168H226L214 184L208 168Z", "#fff") + p("M206 144v-18q0 -14 14 -14t14 14v18h5h-38z", OR, 2) + line("M215 150h10", 3) + line("M196 118q-8 10 0 22M244 118q8 10 0 22", 2.4, OR) + floor());

// a public hall kept open after dark: mats, a fan, water, a light, and someone who holds the key
A.hall = () => wrap(`<rect width="${W}" height="${G}" fill="#22303D"/>` + circ(90, 66, 20, "#F0E4D2", 0) + circ(98, 60, 17, "#22303D", 0) + line("M166 44v.1M220 80v.1M40 130v.1M560 40v.1M606 92v.1M130 104v.1", 4, "#8E99A3") + ground("#C9C2B6") + p(`M20 ${G}V210H86V${G}M560 ${G}V190H624V${G}`, "#2C3C4A", 2, "#5C6B78") + rect(40, 236, 14, 16, OR, 1.6) + rect(580, 220, 14, 16, OR, 1.6) +
  rect(112, 142, 424, G - 142, "#F6EFE6") + p("M94 142L128 104H520L554 142Z", GREEN) + fan(230, 170) + fan(420, 170) + rect(142, 188, 52, 52, "#22303D") + line("M168 188V240M142 214H194", 2, PAPER) + rect(456, 184, 60, G - 184, "#22303D") +
  p("M150 326h110v10h-110zM282 326h110v10h-110z", "#4F8C80", 2) + [[156, 1, "grey"], [288, 0, "bun"]].map(([x, c, h]) => circ(x + 14, 312, 12, SKIN[c]) + p(`M${x + 2} 312q0 -14 13 -13q-6 6 -6 18z`, h === "grey" ? BACK : INK, 0) + p(`M${x + 26} 324q4 -18 30 -16q40 0 46 16z`, COOL)).join("") + p("M206 270h34v-14h-34zM214 270v22M232 270v22", "none", 0) +
  sit({ x: 418, skin: 2, k: .9, face: -1, arm: [30, -70] }) + rect(400, G - 38, 38, 38, "#C9964A", 2) + p(`M378 ${G - 82}h16v20h-16z`, "#fff", 1.8) + man({ x: 486, skin: 0, hair: "bun", skirt: true, k: .96, arms: [[-26, -64], [36, -84]] }) + circ(526, G - 82, 6, "none", 3, GOLD) + line(`M532 ${G - 82}h14v6`, 3, GOLD) + floor());

// care: one person fans an older relative, keeps a child close and watches the pot on the stove
A.care = () => wrap(ground() + rays(120, 6, 9, .45, .89, 72, 46) + rect(84, 124, 472, G - 124, WALL) + p("M66 124L98 88H542L574 124Z", "#C9764A") + line("M150 90L138 122M214 90L206 122M278 90L274 122M342 90V122M406 90L410 122M470 90L478 122", 2) + warmAir(180, 160, 3, 30) + rect(280, 156, 70, 58, "#DCE8E5") + line("M315 156V214M280 185H350", 2) + warmAir(464, 160, 3, 30) +
  p("M112 296H262V282H112ZM120 296V336M254 296V336", "#7FA7B8") + rect(112, 262, 30, 20, "#fff", 2) + circ(138, 262, 14, SKIN[1]) + p("M126 258q0 -14 14 -13t10 8q-12 -4 -24 5z", BACK, 1.4) + p("M152 282q2 -24 34 -22q52 0 66 22z", COOL) + man({ x: 306, skin: 0, hair: "bun", skirt: true, arms: [[-46, -88], [40, -66]] }) + p(`M242 ${G - 116}q22 -10 26 16q-14 14 -28 2z`, GOLD, 2) + man({ x: 372, k: .62, skin: 0, child: true, arms: [[-42, -106], [20, -56]] }) +
  rect(440, 278, 92, G - 278, "#D9D2C6") + p("M462 278v-26h48v26z", "#9AA3A8") + line("M456 252H516", 4) + p("M470 300q8 -12 16 0t16 0v12h-32z", OR, 1.8) + pot(404, G, .8) + floor());

// rest that costs nothing: a paid break in the shade, with water, while the work waits
A.rest = () => wrap(town(`M12 ${G}V170H80V${G}M28 194h14v18h-14zM52 194h14v18h-14z`) + ground() + rays(20, 8, 6, .5, .87, 240, 40) + p(`M96 ${G - 34}h96v10h-96zM110 ${G - 34}l-10 -46M178 ${G - 34}l10 -46`, "#D9D2C6") + circ(122, G - 12, 12, PAPER, 4) + circ(170, G - 12, 12, PAPER, 4) + p(`M112 ${G - 34}v-28h30v28zM146 ${G - 34}v-40h28v40z`, "#C9964A", 2) +
  shade(`M284 176H604L628 ${G}H316Z`) + p("M262 176L294 138H594L622 176Z", GREEN) + line("M282 176V336M604 176V336", 5) + line("M308 298H470M320 298V336M458 298V336", 5) + sit({ x: 334, skin: 1, arm: [32, -78] }) + p(`M364 ${G - 90}h11l-2 14h-7z`, "#BFD8DF", 2) + sit({ x: 420, skin: 0, hat: "scarf", arm: [32, -78] }) + p(`M450 ${G - 90}h11l-2 14h-7z`, "#BFD8DF", 2) +
  rect(496, 276, 34, 60, "#7FB2C4") + line("M496 312h-9", 4) + man({ x: 566, skin: 2, hat: "hard", arms: [[-26, -72], [22, -56]] }) + rect(524, G - 98, 26, 32, "#fff", 2) + line("M530 " + (G - 88) + "h14M530 " + (G - 80) + "h14M530 " + (G - 72) + "h8", 1.8) + circ(377, 210, 15, "#fff") + line("M377 210V200M377 210L385 213", 2) + floor());
module.exports = { A, W, H };
