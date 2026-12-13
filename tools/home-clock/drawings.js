// Common Shade: the Heat Clock's eight drawings (tools/build-home.js, when CLOCK.on in tools/home-text.js).
// Line drawings on the day band's ink: strokes in the canvas colour, one accent in orange, no numbers and no people's
// faces. Each is drawn at its final pose; a part that moves carries a class (hk-m-*) whose motion, in home-clock.css,
// plays once into that pose when its scene opens and never loops. With motion off, or under reduced motion, it simply
// stands at its final pose.
"use strict";
const S = (body) => `<svg viewBox="0 0 240 140" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`;

module.exports = {
  // 02:00, a room that never cooled: the ceiling fan turns slowly over a low bed
  fan: S(`<path d="M40 14H200"/><path d="M120 14V40"/>
<g class="hk-m-spin" style="transform-origin:120px 44px"><ellipse cx="86" cy="44" rx="32" ry="4"/><ellipse cx="154" cy="44" rx="32" ry="4"/><circle cx="120" cy="44" r="5" class="hk-a"/></g>
<path d="M52 118H188"/><path d="M60 118V104H180V118"/><path d="M66 104c6-8 22-8 28 0"/><path d="M28 126H212" opacity=".4"/>`),
  // 06:00, the canal: the water line falls while the salt line beneath it rises
  water: S(`<path d="M20 30H220" opacity=".4"/><path d="M30 34l18 86H192l18-86"/>
<path class="hk-m-fall" d="M44 62Q82 56 120 62T196 62"/>
<path class="hk-m-rise hk-a" stroke-dasharray="3 7" d="M52 104Q86 98 120 104T188 104"/>
<path d="M110 30V18M104 22l6-6 6 6" opacity=".6"/>`),
  // 09:00, the field: the sun climbs while the working day moves along a narrowing window
  field: S(`<path d="M24 110H216"/><path d="M40 110q4-14 8 0M70 110q4-14 8 0M100 110q4-14 8 0M130 110q4-14 8 0M160 110q4-14 8 0M190 110q4-14 8 0"/>
<path d="M36 128H204" opacity=".4"/><path d="M36 124V132M204 124V132" opacity=".4"/>
<g class="hk-m-climb"><circle cx="160" cy="34" r="12" class="hk-a"/></g>
<circle class="hk-m-walk" cx="150" cy="128" r="4" fill="currentColor"/>`),
  // 12:00, school closes early: the clock's hand reaches noon and the bell swings
  bell: S(`<circle cx="80" cy="70" r="44"/><path d="M80 32v6M80 102v6M42 70h6M112 70h6" opacity=".6"/>
<path class="hk-m-hand" style="transform-origin:80px 70px" d="M80 70V40"/><path d="M80 70l18 10"/><circle cx="80" cy="70" r="3" fill="currentColor"/>
<path d="M170 24V34"/><g class="hk-m-swing" style="transform-origin:170px 34px"><path class="hk-a" d="M150 78q0-38 20-42q20 4 20 42z"/><circle cx="170" cy="86" r="5"/></g>`),
  // 13:00, the next order: a card arrives on the phone and its time to accept runs down
  phone: S(`<rect x="86" y="10" width="68" height="120" rx="12"/><path d="M110 18h20" opacity=".6"/>
<g class="hk-m-drop"><rect x="94" y="44" width="52" height="34" rx="6"/><path d="M102 56h28M102 66h18" opacity=".7"/></g>
<path d="M96 96H144" opacity=".35"/><path class="hk-m-shrink hk-a" style="transform-origin:96px 96px" d="M96 96H144" stroke-width="4"/>
<path d="M36 70h30M174 70h30" opacity=".3"/>`),
  // 15:00, everyone at once: the meter's needle sweeps towards the far end of its dial
  meter: S(`<path d="M50 104a70 70 0 0 1 140 0"/><path d="M60 104h-10M190 104h-10M70 62l7 6M170 62l-7 6M120 34v10" opacity=".6"/>
<path class="hk-a" d="M162 56a70 70 0 0 1 28 48" stroke-width="5" opacity=".8"/>
<path class="hk-m-needle" style="transform-origin:120px 104px" d="M120 104L120 52"/><circle cx="120" cy="104" r="6" fill="currentColor"/>
<path d="M40 126H200" opacity=".4"/>`),
  // 18:00, the stall closes: the shutter comes down and a line of the day's ledger fades
  shutter: S(`<path d="M40 20H160V120H40z"/><path d="M36 20H164"/>
<g class="hk-m-lower" style="transform-origin:100px 20px"><path d="M42 30H158M42 42H158M42 54H158M42 66H158M42 78H158M42 90H158" opacity=".8"/></g>
<path d="M186 44h28M186 60h28M186 76h20" opacity=".6"/><path class="hk-m-fade hk-a" d="M186 92h28" stroke-width="3"/>
<path d="M24 120H216" opacity=".4"/>`),
  // 22:00, a call no one answers: the phone lying on a table rings three times into the dark, then stops
  ring: S(`<rect x="104" y="48" width="32" height="58" rx="6"/><path d="M114 56h12" opacity=".6"/><path d="M84 106H156" opacity=".6"/>
<g class="hk-m-ring hk-a"><path d="M92 60a30 30 0 0 1 0 36"/><path d="M148 60a30 30 0 0 0 0 36"/></g>
<g class="hk-m-ring2 hk-a" opacity=".6"><path d="M78 50a50 50 0 0 1 0 56"/><path d="M162 50a50 50 0 0 0 0 56"/></g>
<path d="M30 128H210" opacity=".3"/><circle cx="196" cy="26" r="7" opacity=".5"/>`),
};
