/* Common Shade: three small line drawings for the homepage's three decisions (tools/build-home.js), one stroke family and
   one footprint: a site plan marked up on a visit, two options side by side with one box still blank, and a budget with
   one line queried. Original, decorative and hidden from screen readers; the words beside each carry the meaning. */
"use strict";
const wrap = s => `<svg class="hp-art" viewBox="0 0 132 88" aria-hidden="true" focusable="false">${s}</svg>`;
const INK = 'class="k"', SOFT = 'class="s"', HOT = 'class="o"', FIX = 'class="g"';
module.exports = {
  field: wrap(`<path ${SOFT} d="M4 30H128M4 48H128M58 4V30M58 48V84M76 4V30M76 48V84"/><path ${INK} d="M8 6h42v18H8zM20 6v18M84 6h40v18H84zM8 56h30v24H8zM84 56h40v10H84zM84 72h22v8H84z"/><path ${FIX} d="M46 62a7 7 0 1 0 .1 0M48 74v6M112 34a5 5 0 1 0 .1 0"/><path ${HOT} d="M62 34l10 10M72 34L62 44M74 36q12 -14 22 -6"/>`),
  invest: wrap(`<path ${INK} d="M10 8h50v72H10zM72 8h50v72H72z"/><path ${SOFT} d="M18 34h34M18 48h34M18 62h34M80 34h34M80 48h34M80 62h34"/><path ${INK} d="M18 22h20M80 22h26"/><path ${FIX} d="M44 27l3 3 6 -7M44 55l3 3 6 -7M106 41l3 3 6 -7"/><path ${HOT} d="M104 53h10v10H104z" stroke-dasharray="3 3"/>`),
  review: wrap(`<path ${INK} d="M22 6h66v76H22zM30 18h30"/><path ${SOFT} d="M30 32h28M30 44h34M30 56h24M30 68h30M72 32h8M72 44h8M72 56h8M72 68h8"/><path ${HOT} d="M26 50q30 -8 58 0t-2 12q-28 6 -54 0t-2 -12M88 56q14 0 18 -12"/><path ${INK} d="M100 28h24M100 36h16"/>`),
};
