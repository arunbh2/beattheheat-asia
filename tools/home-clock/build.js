// Common Shade: the Heat Clock, called by tools/build-home.js when CLOCK.on in tools/home-text.js.
// Every moment is a record of data/core/HEATWAVE_DAY.json (its story, film, fact, source, cycles and actions); this adds
// only the place, its clock, the question and a drawing (tools/home-clock/drawings.js). It writes /home-clock.js (the
// moments as window.HK, then tools/home-clock/clock.js) and returns what the homepage holds:
//   first   the scene's starting content (empty: the script writes it)
//   strip   the one-line invitation under the opening; a script inside it names the moment that is nearest now
//           while the page is read in, so nothing moves after the first paint
//   loader  the script that fetches /home-clock.js only as a reader nears the band
//   links   every page the clock links to, for build-home's check that each exists
"use strict";
const fs = require("fs"), path = require("path");
const DRAW = require("./drawings.js");

module.exports = function clock({ D, K, esc, ROOT, V }) {
  const loopName = id => { const l = D.LOOPS.find(x => x.id === id); if (!l) throw new Error(`home-clock: HEATWAVE_DAY names cycle "${id}", which data/core has not got`); return l.name; };
  const leverTitle = id => { const l = D.LEVERS.find(x => x.id === id); if (!l) throw new Error(`home-clock: HEATWAVE_DAY names action "${id}", which data/core has not got`); return l.title; };
  const M = D.HEATWAVE_DAY.map(h => {
    const k = K.moments[h.time];
    if (!k) throw new Error(`home-clock: HEATWAVE_DAY has a moment at ${h.time} with no entry in CLOCK.moments (tools/home-text.js): add its place, clock, question and drawing`);
    if (!DRAW[k.draw]) throw new Error(`home-clock: ${h.time} names drawing "${k.draw}", which tools/home-clock/drawings.js has not got`);
    try { new Intl.DateTimeFormat("en-GB", { timeZone: k.tz }); } catch (e) { throw new Error(`home-clock: ${h.time} names time zone "${k.tz}", which is not a time zone`); }
    const id = h.time.replace(":", "");
    return {
      time: h.time, id, place: k.place, tz: k.tz, inPlace: k.inPlace, q: k.q, svg: DRAW[k.draw],
      title: h.title, who: h.who, text: h.text, fact: h.fact || "", source: h.source && h.source.url ? { label: h.source.label, url: h.source.url } : null,
      video: h.video || "", poster: h.video ? h.video.replace(/\.mp4$/, ".jpg") : "",
      loops: (h.loops || []).map(x => ({ id: x, name: loopName(x) })), levers: (h.levers || []).map(x => ({ id: x, title: leverTitle(x) })),
    };
  });
  const extra = Object.keys(K.moments).filter(t => !M.some(m => m.time === t));
  if (extra.length) throw new Error(`home-clock: CLOCK.moments has ${extra.join(", ")}, which HEATWAVE_DAY has not got`);
  M.forEach(m => { [m.video, m.poster].filter(Boolean).forEach(f => { if (!fs.existsSync(path.join(ROOT, f))) throw new Error(`home-clock: ${m.time} names ${f}, which is not in the repository`); }); });

  const W = { now: K.now("{t}", "{p}"), anyCity: K.anyCity, composite: K.composite, minute: K.minute, next: K.next, motionOn: K.motionOn, motionOff: K.motionOff,
    leave: K.leave, watch: K.watch, fact: K.fact, source: K.source, evidence: K.evidence, loops: K.loops, levers: K.levers, story: K.story };
  const src = fs.readFileSync(path.join(__dirname, "clock.js"), "utf8");
  fs.writeFileSync(path.join(ROOT, "home-clock.js"), `/* Common Shade: the Heat Clock. Written by tools/home-clock/build.js from data/core/HEATWAVE_DAY.json and tools/home-text.js; do not edit. */\nwindow.HK=${JSON.stringify({ m: M, t: W })};\n${src}`);

  // the scene itself comes with the script; the loader reserves its space at once, so nothing below it moves, and
  // without a script the band reads as the plain list of hours (this keeps the homepage under its size limit)
  const m0 = M[0], film = id => `/story/#watch-day-${id}`, first = "";

  // the strip: the same choice as the clock makes, in a few lines read in with the page (place clocks, nearest hour;
  // every moment is on the hour). Its words are escaped here, at build time.
  const S = M.map(m => [m.time, m.tz, esc(m.place), esc(m.q)]);
  const strip = `<div class="hk-strip"><div class="hp-in"><a href="#day" data-goatcounter-click="home-clock-strip"><span class="hk-strip__k">${esc(K.k)}</span> <span class="hk-strip__m" data-hk-strip><time>${esc(m0.time)}</time> · ${esc(m0.place)}</span> <span class="hk-strip__go">${esc(K.strip)} <span aria-hidden="true">→</span></span></a>
<script>(function(){var S=${JSON.stringify(S)},e=document.querySelector("[data-hk-strip]"),b=0,B=1e9,d=new Date(),o=d.getHours()*60+d.getMinutes();if(!e)return;
S.forEach(function(s,i){var a=o,g;try{a=new Intl.DateTimeFormat("en-GB",{timeZone:s[1],hour:"2-digit",minute:"2-digit",hourCycle:"h23"}).format(d).split(":");a=a[0]%24*60+ +a[1]}catch(x){a=o}
g=Math.abs(a-s[0].slice(0,2)*60);g=Math.min(g,1440-g);if(g<B){B=g;b=i}});window.HK_I=b;e.innerHTML="<time>"+S[b][0]+"</time> · "+S[b][2]+" · <q>"+S[b][3]+"</q>"})()</script></div></div>
`;

  // fetched only as a reader nears the band (or once the page has loaded, where the browser cannot watch for that)
  const loader = `\n<script>(function(){var b=document.getElementById("day"),k=document.querySelector("[data-hk]"),d;if(!b)return;if(k)k.classList.add("hk--wait");function go(){if(d)return;d=1;var s=document.createElement("script");s.src="/home-clock.js?v=${V}";document.body.appendChild(s)}
if(window.IntersectionObserver){var o=new IntersectionObserver(function(e){if(e[0].isIntersecting){o.disconnect();go()}},{rootMargin:"900px"});o.observe(b)}else addEventListener("load",go)})()</script>`;

  const links = ["/story/", "/loops/", "/actions/"].concat(M.map(m => film(m.id)));
  return { first, strip, loader, links };
};
