#!/usr/bin/env node
// Common Shade: builds the map film "Heat by day, and by night" (tools/films/heat-asia-map.html), a 45-second
// documentary-style map explainer on extreme heat in South and Southeast Asia, in the craft of the finn-vox-maps skill
// and within the site's rules: the repo's renderer and Piper voice, Natural Earth maps (public domain), a drawn faceless
// figure instead of photographs of people, no ranking, and every figure read from the site's own checked data.
//   1. node tools/films/heat-asia-map.build.js             (writes the page; reads heat-asia-map.timing.json if present)
//   2. PIPER_VOICE=/path/en-us-libritts-high.onnx FILM_PACE=short python3 tools/films/narrate.py heat-asia-map
//   3. node tools/films/heat-asia-map.build.js             (again, so every cut follows the voice)
//   4. FILM_W=1920 FILM_H=1080 node tools/films/render.js heat-asia-map 0 30 41  -> media/films/heat-asia-map.mp4
// Map layers: tools/films/map-assets/make.py. Figures: data/site/heat-futures.json (World Bank CCKP, CMIP6 0.25°) and the
// gated night-heat line on /a-livable-future/ (tools/wb-heat-text.js).
"use strict";
const fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, "..", ".."), NAME = "heat-asia-map";
const HF = JSON.parse(fs.readFileSync(path.join(ROOT, "data", "site", "heat-futures.json"), "utf8"));
const N = JSON.parse(fs.readFileSync(path.join(__dirname, NAME + ".narration.json"), "utf8"));
const TF = path.join(__dirname, NAME + ".timing.json");
const T = fs.existsSync(TF) ? JSON.parse(fs.readFileSync(TF, "utf8")) : null;

// ---- figures, from the data (model median; reference 1995-2014; around 2050 = 2040-2059; SSP2-4.5) ----
const med = (city, ind, sc, per) => HF.cities[city].values[ind][sc][per].median;
const F = {
  delhi: { now: Math.round(med("delhi", "hd35", "historical", "1995-2014")), then: Math.round(med("delhi", "hd35", "ssp245", "2040-2059")),
    p10: Math.round(HF.cities.delhi.values.hd35.ssp245["2040-2059"].p10), p90: Math.round(HF.cities.delhi.values.hd35.ssp245["2040-2059"].p90) },
  manila: { now: Math.round(med("manila", "tr26", "historical", "1995-2014")), then: Math.round(med("manila", "tr26", "ssp245", "2040-2059")),
    p10: Math.round(HF.cities.manila.values.tr26.ssp245["2040-2059"].p10), p90: Math.round(HF.cities.manila.values.tr26.ssp245["2040-2059"].p90) }
};
// the narration rounds these; stop if the data no longer says what the voice says
const said = [[F.delhi.now, 95, 105, "about a hundred days"], [F.delhi.then, 115, 125, "about a hundred and twenty"],
  [F.manila.then, 250, 260, "about two hundred and fifty-five"], [F.manila.then / F.manila.now, 1.8, 2.25, "roughly double"]];
for (const [v, lo, hi, w] of said) if (!(v >= lo && v <= hi)) throw new Error(`${NAME}: the narration says "${w}" but the data gives ${v}; rewrite the line`);
// the night-heat line must still be shown on /a-livable-future/ (its source check passed)
const LF = fs.readFileSync(path.join(ROOT, "a-livable-future", "index.html"), "utf8");
if (!/More than 10°C/.test(LF)) throw new Error(`${NAME}: the "more than 10°C hotter at night" line is not shown on /a-livable-future/; it cannot be used here`);
if (!/\b10\b|ten degrees/.test(N.scenes[3])) throw new Error(`${NAME}: scene 4 no longer carries the night-heat figure`);

// ---- geography: same grid as map-assets/make.py ----
const G = { L: 46, T: 54, PPD: 30, W: 3180, H: 2340 };
const xy = (lon, lat) => [(lon - G.L) * G.PPD, (G.T - lat) * G.PPD];
const PLACES = { delhi: { name: "Delhi", ll: [77.21, 28.61] }, manila: { name: "Manila", ll: [120.98, 14.6] } };
const LABELS = [{ t: "SOUTH ASIA", ll: [76.5, 20.5], r: -3 }, { t: "SOUTHEAST ASIA", ll: [106.5, 10.5], r: 2.5 }];

const scenes = N.scenes.map((s, i) => {
  const parts = s.split("|").map(x => x.trim()), tm = T ? T.scenes[i] : { start: i * 7.5, dur: 7.5, beats: parts.map((_, k) => 0.35 + k * 3) };
  return { i, parts, start: tm.start, dur: tm.dur, beats: tm.beats };
});
const total = T ? T.total : scenes.reduce((a, s) => a + s.dur, 0);
const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;");
const svg = fs.readFileSync(path.join(__dirname, "map-assets", "outlines.svg"), "utf8").replace(/^<svg[^>]*>/, "").replace(/<\/svg>\s*$/, "");

// a drawn, faceless figure resting on a bed on a warm night (illustrative; no person is shown)
const FIGURE = `<svg viewBox="0 0 640 560" class="draw" aria-hidden="true">
  <rect width="640" height="560" fill="#1d2a3a"/>
  <rect x="380" y="60" width="200" height="190" fill="#2b3d55" stroke="#F6E7D7" stroke-width="6"/>
  <line x1="480" y1="60" x2="480" y2="250" stroke="#F6E7D7" stroke-width="5"/><line x1="380" y1="155" x2="580" y2="155" stroke="#F6E7D7" stroke-width="5"/>
  <circle cx="530" cy="105" r="22" fill="#F6E7D7"/>
  <g fill="#3a4f6b"><rect x="390" y="190" width="30" height="60"/><rect x="425" y="170" width="40" height="80"/><rect x="500" y="200" width="34" height="50"/><rect x="540" y="180" width="30" height="70"/></g>
  <g fill="#F26430" opacity=".85"><rect x="432" y="182" width="8" height="8"/><rect x="448" y="200" width="8" height="8"/><rect x="510" y="212" width="8" height="8"/></g>
  <rect x="70" y="360" width="440" height="34" rx="6" fill="#F6E7D7"/><rect x="70" y="394" width="14" height="90" fill="#F6E7D7"/><rect x="496" y="394" width="14" height="90" fill="#F6E7D7"/>
  <g fill="none" stroke="#FAF7F2" stroke-width="9" stroke-linecap="round" stroke-linejoin="round">
    <circle cx="130" cy="328" r="28" fill="#FAF7F2"/>
    <path d="M160 340 L330 340 L420 350"/><path d="M230 340 L250 300 L290 300"/><path d="M330 340 L360 310 L440 330"/>
  </g>
  <g class="fan" transform="translate(240 170)"><line x1="0" y1="-120" x2="0" y2="0" stroke="#F6E7D7" stroke-width="5"/>
    <g class="blades"><ellipse rx="70" ry="9" fill="#F6E7D7"/><ellipse rx="70" ry="9" fill="#F6E7D7" transform="rotate(60)"/><ellipse rx="70" ry="9" fill="#F6E7D7" transform="rotate(120)"/></g></g>
  <g class="waves" fill="none" stroke="#F26430" stroke-width="4" stroke-linecap="round" opacity=".9">
    <path d="M120 270 q10 -14 0 -28 q-10 -14 0 -28"/><path d="M160 262 q10 -14 0 -28 q-10 -14 0 -28"/><path d="M200 270 q10 -14 0 -28 q-10 -14 0 -28"/></g>
</svg>`;

// the words of scene 4, revealed one by one through the scene (the key figure in an inverted box)
const S4 = { words: "Dense city districts can stay".split(" "), key: "more than 10 °C", tail: "hotter at night than the countryside.".split(" ") };

const data = { total, scenes: scenes.map(({ i, parts, start, dur, beats }) => ({ i, parts, start, dur, beats })), F, G,
  places: Object.fromEntries(Object.entries(PLACES).map(([k, p]) => [k, { name: p.name, xy: xy(...p.ll) }])),
  labels: LABELS.map(l => ({ ...l, xy: xy(...l.ll) })) };

const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Heat by day, and by night</title>
<style>
@font-face{font-family:Anton;src:url(fonts/Anton-Regular.ttf)}
@font-face{font-family:Hanken;src:url(fonts/HankenGrotesk-Bold.ttf);font-weight:700}
@font-face{font-family:Hanken;src:url(fonts/HankenGrotesk-Medium.ttf);font-weight:500}
@font-face{font-family:News;src:url(fonts/Newsreader-Italic.ttf);font-style:italic}
:root{--ink:#16202B;--canvas:#FAF7F2;--orange:#F26430;--ember:#B8401A;--cream:#F6E7D7;--ocean:#d9e3eb;--paper:#f2efe7}
*{box-sizing:border-box;margin:0;padding:0}
html,body{width:1920px;height:1080px;overflow:hidden;background:var(--ink);font-family:Hanken,sans-serif;color:var(--canvas)}
#stage{position:absolute;inset:0;perspective:1500px;perspective-origin:960px 470px;overflow:hidden;background:var(--ocean)}
#plane{position:absolute;left:0;top:0;width:${G.W}px;height:${G.H}px;transform-origin:0 0;transform-style:preserve-3d;background:var(--ocean)}
#plane img,#plane svg.ol{position:absolute;left:0;top:0;width:${G.W}px;height:${G.H}px}
#relief{opacity:0}
#shade{mix-blend-mode:multiply;opacity:.36}
svg.ol path{fill:#ebe6da;stroke:#9a8f80;stroke-width:1.1px;vector-effect:non-scaling-stroke}
svg.ol path.r{fill:#ecc9b3}
#plane.sat svg.ol path{fill:none;stroke:#fff7ed;stroke-width:1.6px}
#plane.sat svg.ol{filter:drop-shadow(0 0 3px #F26430) drop-shadow(0 0 7px rgba(242,100,48,.75))}
#route{position:absolute;left:0;top:0;width:${G.W}px;height:${G.H}px;overflow:visible}
#route path{fill:none;stroke:#fff;stroke-width:2.6px;vector-effect:non-scaling-stroke;filter:drop-shadow(0 0 6px rgba(255,255,255,.8))}
.pin,.lab,.ring{position:absolute;transform-style:preserve-3d}
.pin .up{position:absolute;left:0;bottom:0;transform-origin:50% 100%;font-size:1.7em;display:flex;flex-direction:column;align-items:center;opacity:0}
.pin .tag{background:var(--ink);color:#fff;font:700 50px Hanken;padding:8px 22px;letter-spacing:.04em;text-transform:uppercase;white-space:nowrap}
.pin .stem{width:5px;height:80px;background:var(--ink)}
.pin .dot{width:30px;height:30px;border-radius:50%;background:var(--orange);border:5px solid #fff;margin-bottom:-15px}
.sat .pin .stem{background:#fff}
.lab .up{position:absolute;left:0;top:0;transform-origin:50% 100%;opacity:0}
.lab b{display:inline-block;background:var(--ink);color:#fff;font:400 64px Anton;letter-spacing:.03em;padding:2px 20px 0;white-space:nowrap}
.ring .up{position:absolute;left:-150px;top:-150px;width:300px;height:300px;border:5px dashed #fff;border-radius:50%;opacity:0}
.shift{position:absolute;left:0;right:0;height:300px;backdrop-filter:blur(7px);-webkit-backdrop-filter:blur(7px);opacity:0;pointer-events:none}
#shiftT{top:0;-webkit-mask-image:linear-gradient(#000 35%,transparent);mask-image:linear-gradient(#000 35%,transparent)}
#shiftB{bottom:0;-webkit-mask-image:linear-gradient(transparent,#000 65%);mask-image:linear-gradient(transparent,#000 65%)}
#wash{position:absolute;inset:0;opacity:0;pointer-events:none}
.card{position:absolute;opacity:0}
.stat{left:90px;bottom:200px;background:var(--canvas);color:var(--ink);padding:26px 34px 28px;width:760px;border-radius:4px}
.stat .k{font:700 22px Hanken;letter-spacing:.12em;text-transform:uppercase;color:var(--ember)}
.stat .row{display:flex;align-items:baseline;gap:22px;margin-top:14px}
.stat .n{font:400 120px/1 Anton}
.stat .u{font:500 28px/1.3 Hanken;color:#3b4652}
.stat .arrow{font:400 80px/1 Anton;color:var(--orange)}
.stat .src{font:500 20px/1.4 Hanken;color:#5b6570;margin-top:14px}
.hdr{left:0;right:0;top:64px;text-align:center;font:italic 64px News;color:#fff;text-shadow:0 2px 14px rgba(0,0,0,.5)}
#split{position:absolute;inset:0;opacity:0}
#frame{position:absolute;left:110px;top:170px;width:700px;height:620px;border:6px solid #f4f1ea;overflow:hidden;background:#1d2a3a}
#frame svg{width:100%;height:100%;transform-origin:50% 60%}
#frame .cap{position:absolute;left:0;bottom:0;background:#f4f1ea;color:var(--ink);font:700 20px Hanken;letter-spacing:.1em;text-transform:uppercase;padding:8px 14px}
#words{position:absolute;left:900px;top:210px;width:900px;font:700 72px/1.22 Hanken;color:#fff}
#words span{opacity:0;display:inline-block;margin-right:.24em}
#words span.key{background:#f4f1ea;color:var(--ember);padding:0 .2em;margin-right:.3em}
#words .src{display:block;opacity:0;font:500 26px Hanken;color:var(--cream);margin-top:30px;letter-spacing:.02em}
#climax{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;opacity:0}
#climax .big{font:400 300px/1 Anton;color:#fff;text-shadow:0 8px 40px rgba(0,0,0,.35)}
#climax .tags{display:flex;gap:18px;margin-top:26px}
#climax .tags span{border:3px solid #fff;color:#fff;font:700 28px Hanken;padding:8px 18px;letter-spacing:.03em}
#climax .note{margin-top:30px;background:#f4f1ea;color:var(--ember);font:700 40px Hanken;padding:8px 22px}
#close{position:absolute;inset:0;background:var(--canvas);color:var(--ink);opacity:0;padding:140px 160px}
#close .brand{font:400 120px/1 Anton;letter-spacing:.02em}
#close .brand i{color:var(--orange);font-style:normal}
#close .line{font:italic 54px/1.3 News;margin-top:40px;max-width:1400px}
#close .url{font:700 40px Hanken;color:var(--ember);margin-top:36px}
#close .src{position:absolute;left:160px;right:160px;bottom:200px;font:500 21px/1.5 Hanken;color:#4b5560;border-top:2px solid #d8d2c6;padding-top:18px}
#cc{position:absolute;left:50%;bottom:56px;transform:translateX(-50%);max-width:1560px;text-align:center;font:700 36px/1.35 Hanken;color:#fff;background:rgba(22,32,43,.82);padding:10px 26px;border-radius:6px}
#cc:empty{display:none}
</style></head><body>
<div id="stage">
  <div id="plane">
    <img id="relief" src="map-assets/relief.jpg" alt="">
    <svg class="ol" viewBox="0 0 ${G.W} ${G.H}">${svg}</svg>
    <img id="shade" src="map-assets/shade.jpg" alt="">
    <svg id="route" viewBox="0 0 ${G.W} ${G.H}"><path id="rt" d=""/></svg>
    ${data.labels.map((l, k) => `<div class="lab" style="left:${l.xy[0]}px;top:${l.xy[1]}px"><div class="up" id="lab${k}"><b>${esc(l.t)}</b></div></div>`).join("")}
    ${Object.entries(data.places).map(([k, p]) => `<div class="pin" style="left:${p.xy[0]}px;top:${p.xy[1]}px"><div class="up" id="pin-${k}"><span class="tag">${esc(p.name)}</span><span class="stem"></span><span class="dot"></span></div></div>`).join("")}
    <div class="ring" style="left:${data.places.manila.xy[0]}px;top:${data.places.manila.xy[1]}px"><div class="up" id="ring"></div></div>
  </div>
  <div id="wash"></div>
  <div class="shift" id="shiftT"></div><div class="shift" id="shiftB"></div>
</div>
<div class="card hdr" id="hdr2">By day</div>
<div class="card hdr" id="hdr3">By night</div>
<div class="card stat" id="stat2"><p class="k">Days a year above 35 °C · Delhi grid cell</p>
  <div class="row"><span class="n">${F.delhi.now}</span><span class="u">model reference<br>1995–2014</span><span class="arrow" id="ar2">→</span><span class="n" id="n2">${F.delhi.then}</span><span class="u" id="u2">around 2050</span></div>
  <p class="src">Model median, intermediate emissions (SSP2-4.5); models' range around 2050: ${F.delhi.p10} to ${F.delhi.p90}. World Bank Climate Change Knowledge Portal, CMIP6.</p></div>
<div class="card stat" id="stat3"><p class="k">Nights a year above 26 °C · Manila grid cell</p>
  <div class="row"><span class="n">${F.manila.now}</span><span class="u">model reference<br>1995–2014</span><span class="arrow" id="ar3">→</span><span class="n" id="n3">${F.manila.then}</span><span class="u" id="u3">around 2050</span></div>
  <p class="src">Model median, intermediate emissions (SSP2-4.5); models' range around 2050: ${F.manila.p10} to ${F.manila.p90}. World Bank Climate Change Knowledge Portal, CMIP6.</p></div>
<div id="split">
  <div id="frame">${FIGURE}<span class="cap">Illustrative drawing</span></div>
  <p id="words">${S4.words.map(w => `<span>${esc(w)}</span>`).join("")}<span class="key">${esc(S4.key)}</span>${S4.tail.map(w => `<span>${esc(w)}</span>`).join("")}<span class="src">World Bank, A Livable Future (2026): how much hotter dense urban areas can stay at night. An upper end; it differs by city, season and night.</span></p>
</div>
<div id="climax"><div class="big">${F.manila.then}</div>
  <div class="tags"><span>hot nights a year</span><span>Manila grid cell, around 2050</span><span>model median</span></div>
  <div class="note">Projections, not forecasts.</div></div>
<div id="close"><p class="brand">COMMON <i>SHADE</i></p>
  <p class="line">How people are protected is still being decided, city by city.</p>
  <p class="url">beattheheat.asia/heat-futures/</p>
  <p class="src">Projections: World Bank Climate Change Knowledge Portal, CMIP6 0.25° ensemble; median of models for the grid cell nearest each city; model reference 1995–2014, around 2050 = 2040–2059, intermediate emissions (SSP2-4.5). Night heat: World Bank, A Livable Future (2026). Maps: Natural Earth (public domain). Voice: LibriTTS via Piper (CC BY 4.0). Drawings are illustrative; no one is shown.</p></div>
<div id="cc"></div>
<script>
"use strict";
const D = ${JSON.stringify(data)};
const $ = id => document.getElementById(id), plane = $("plane");
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), lerp = (a, b, t) => a + (b - a) * t;
const ease = t => (t = clamp(t), t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2), out = t => 1 - Math.pow(1 - clamp(t), 3);
const P = D.places, at = k => P[k].xy, ll = (lon, lat) => [(lon - D.G.L) * D.G.PPD, (D.G.T - lat) * D.G.PPD], mid = ll(98, 12);
// camera keys per scene: [x, y, zoom, pitch°]; each scene moves from a to b
const CAM = [
  { a: [...mid, .72, 0], b: [...ll(97, 13), .82, 6] },
  { a: [...at("delhi"), 1.7, 30], b: [...at("delhi"), 2.5, 48] },
  { a: [...at("delhi"), 1.2, 38], b: [...at("manila"), 2.3, 46], arc: true },
  { a: [...at("manila"), 1.6, 20], b: [...at("manila"), 1.8, 24] },
  { a: [...at("manila"), 2.0, 40], b: [...at("manila"), 2.9, 46] },
  { a: [...mid, .8, 0], b: [...mid, .8, 0] }
];
function camera(x, y, z, pitch) {
  plane.style.transform = "translate(960px,560px) rotateX(" + pitch + "deg) scale(" + z + ") translate(" + (-x) + "px," + (-y) + "px)";
  const up = "rotateX(" + (-pitch) + "deg) scale(" + (1 / z) + ")";
  document.querySelectorAll(".pin .up,.lab .up").forEach(e => e.style.transform = "translateZ(2px) " + (e.closest(".lab") ? "translate(-50%,-50%) " : "translateX(-50%) ") + up);
  $("ring").style.transform = "translateZ(2px) scale(" + (1 / z * 2.6) + ")";
}
const show = (id, v) => { $(id).style.opacity = v; };
const pop = (t, t0, d = .35) => out((t - t0) / d);
// a curved white route from Delhi to Manila (drawn on the map plane)
(() => { const [x1, y1] = at("delhi"), [x2, y2] = at("manila"), cx = (x1 + x2) / 2, cy = Math.min(y1, y2) - 260; $("rt").setAttribute("d", "M" + x1 + " " + y1 + " Q" + cx + " " + cy + " " + x2 + " " + y2); })();
const RL = $("rt").getTotalLength(); $("rt").style.strokeDasharray = RL; $("rt").style.strokeDashoffset = RL;
function scene(t) { let k = 0; D.scenes.forEach((s, i) => { if (t >= s.start) k = i; }); return k; }
window.tick = ms => {
  const t = ms / 1000, k = scene(t), S = D.scenes[k], u = t - S.start, p = clamp(u / S.dur), C = CAM[k];
  // camera (scene 3 lifts and arcs between the two cities)
  const e = ease(p * (k === 2 ? 1.6 : 1));
  let x = lerp(C.a[0], C.b[0], e), y = lerp(C.a[1], C.b[1], e), z = lerp(C.a[2], C.b[2], e), pitch = lerp(C.a[3], C.b[3], e);
  if (C.arc) z = z - Math.sin(Math.PI * clamp(p * 1.6)) * .55;
  camera(x, y, z, pitch);
  // look of the map in each scene
  const sat = k === 1 || k === 2 || k === 3 || k === 4;
  plane.classList.toggle("sat", sat);
  show("relief", sat ? 1 : 0); show("shade", sat ? 0 : .36);
  $("relief").style.filter = k === 1 ? "saturate(1.05) contrast(1.06)" : k === 2 ? "grayscale(.92) contrast(1.28) brightness(.62)" : k >= 3 ? "grayscale(.8) contrast(1.2) brightness(.7)" : "none";
  const wash = $("wash");
  wash.style.background = k === 2 ? "rgba(14,22,40,.38)" : k === 3 ? "rgba(14,19,26,.72)" : k === 4 ? "rgba(145,42,36,.62)" : "transparent";
  show("wash", k >= 2 && k <= 4 ? 1 : 0);
  ["shiftT", "shiftB"].forEach(id => show(id, k === 1 || k === 2 || k === 4 ? 1 : 0));
  // labels, pins, route
  D.labels.forEach((l, i) => show("lab" + i, k === 0 ? pop(t, S.start + .4 + i * .9) : 0));
  show("pin-delhi", k === 1 ? pop(t, S.start + .3) : k === 2 ? 1 - pop(t, S.start + 1.6) : 0);
  show("pin-manila", k === 2 ? pop(t, S.start + 2.2) : 0);
  $("rt").style.strokeDashoffset = k === 2 ? RL * (1 - out(u / 2.2)) : RL; show("route", k === 2 ? 1 - pop(t, S.start + 3.2, .6) : 0);
  show("ring", k === 4 ? .55 + .45 * Math.sin(u * 4) : 0);
  // cards
  show("hdr2", k === 1 ? pop(t, S.start + .1) : 0); show("hdr3", k === 2 ? pop(t, S.start + .1) : 0);
  show("stat2", k === 1 ? pop(t, S.start + 1.2) : 0); show("stat3", k === 2 ? pop(t, S.start + 2.6) : 0);
  const b2 = D.scenes[1].start + (D.scenes[1].beats[1] || 5), b3 = D.scenes[2].start + (D.scenes[2].beats[1] || 5);
  ["ar2", "n2", "u2"].forEach(id => show(id, k === 1 ? pop(t, b2) : 0)); ["ar3", "n3", "u3"].forEach(id => show(id, k === 2 ? pop(t, b3) : 0));
  $("n2").textContent = Math.round(lerp(D.F.delhi.now, D.F.delhi.then, out((t - b2) / .9)));
  $("n3").textContent = Math.round(lerp(D.F.manila.now, D.F.manila.then, out((t - b3) / .9)));
  // split screen: words on the voice, key figure on its beat
  show("split", k === 3 ? 1 : 0);
  if (k === 3) {
    const sp = [...document.querySelectorAll("#words span:not(.src)")], key = sp.findIndex(s => s.classList.contains("key"));
    const kb = S.beats[1] || 2.4, first = sp.slice(0, key), rest = sp.slice(key + 1);
    first.forEach((s, i) => s.style.opacity = pop(u, .35 + i * (kb - .5) / first.length, .2));
    sp[key].style.opacity = pop(u, kb, .2);
    rest.forEach((s, i) => s.style.opacity = pop(u, kb + .5 + i * .32, .2));
    document.querySelector("#words .src").style.opacity = pop(u, kb + .6 + rest.length * .32, .4);
    document.querySelector("#frame svg").style.transform = "scale(" + lerp(1.02, 1.11, p) + ")";
    document.querySelector("#frame .blades").setAttribute("transform", "rotate(" + (u * 220) + ")");
  }
  show("climax", k === 4 ? pop(t, S.start + .15, .25) : 0);
  show("close", k === 5 ? pop(t, S.start, .3) : 0);
  // captions: the part of the narration for the current beat
  let part = 0; S.beats.forEach((b, i) => { if (u >= b - .1) part = i; });
  $("cc").textContent = k === 5 ? "" : S.parts[part] || "";
};
window.tick(0);
</script></body></html>
`;
fs.writeFileSync(path.join(__dirname, NAME + ".html"), html);
console.log(`${NAME}.html: ${scenes.length} scenes, ${total.toFixed(2)} s${T ? " (timed to the voice)" : " (placeholder timing; voice it, then build again)"}; Delhi ${F.delhi.now}→${F.delhi.then} hot days, Manila ${F.manila.now}→${F.manila.then} hot nights`);
