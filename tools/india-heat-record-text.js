// Common Shade: India's 2026 annual temperature and IMD's January 2027 outlook, in one wording for /countries/india/,
// /el-nino/ and llms-full.txt. Claims: research/2027-01/india-2026-enso/claims.json (tools/enso-outlook.js stops the build if one
// is unconfirmed). The 2026 figure rests on press reports of IMD's briefing of 31 December 2026, so the words say
// "reported", and it is never cited to IMD's outlook of the same day, which does not contain it. Earlier years are IMD's own.
// When IMD's own statement for 2026 is online (last year's was latestnews/statement_1_2026.pdf): stage it in a new batch, then replace RECORD and its claims.
"use strict";
const RECORD = {
  text: "The India Meteorological Department (IMD) reported 2026 as India's warmest year since its records began in 1901: 0.67 °C above normal, just ahead of 2024 at 0.65 °C. The five warmest years in the record have all come since 2009.",
  basis: "The 2026 figure comes from press reports of IMD's briefing of 31 December 2026; its own annual statement was not yet online on 1 January 2027. The earlier years are from IMD's statement for 2025, which compares with the 1991 to 2020 average.",
  limit: "A yearly average does not show how many days or nights were dangerous, or who was exposed.",
  claims: ["j-india-record", "j-india-five", "j-imd-2024"]
};
const JANUARY = {
  text: "For January 2027, IMD expects nights to be warmer than usual over most of India, except isolated areas of East India and eastern Ladakh. It expects days to be warmer than usual over most of the country too, except Punjab and Haryana, and some parts of north Rajasthan, West Bengal, Odisha and Ladakh.",
  cold: "More cold wave days than usual are also expected over some parts of Ladakh, Jharkhand, Odisha, West Bengal, adjoining southeast Bihar, Chhattisgarh and Northeast India, so protection from cold and from heat both matter there in January.",
  claims: ["j-imd-jan-min", "j-imd-jan-max", "j-imd-cold"]
};
const claims = [...RECORD.claims, ...JANUARY.claims];
// the sources behind a set of claims, each once, from the confirmed El Niño batches
function sources(ids) {
  const { C, OK, SRC } = require("./enso-outlook.js").load(), miss = ids.filter(id => !OK[id]);
  if (miss.length) throw new Error(`india-heat-record: claim ${miss.join(", ")} has not passed the source check (research/2027-01/india-2026-enso/confirmed.json)`);
  return [...new Set(ids.flatMap(id => C.claims.find(c => c.id === id).rests_on.map(r => r[0])))].map(k => SRC[k]);
}
// the note inside "Heat context" on /countries/india/
function html(esc, ext) {
  const date = require("./enso-outlook.js").date, cite = ids => `<span class="sol-src">${sources(ids).map(s => ext(s.url, `${s.publisher}, ${date(s.issued)}`)).join(" · ")}</span>`;
  return `<p class="cty-note"><b>2026 in the record:</b> ${esc(RECORD.text)} ${esc(RECORD.limit)} For that, see <a href="/cities/">your city's page</a>. ${esc(RECORD.basis)} ${cite(RECORD.claims)}</p>
<p class="cty-note"><b>The January outlook:</b> ${esc(JANUARY.text)} ${esc(JANUARY.cold)} ${cite(JANUARY.claims)}</p>`;
}
const plain = () => [RECORD.text, RECORD.limit, RECORD.basis, JANUARY.text, JANUARY.cold].join(" ");
module.exports = { RECORD, JANUARY, claims, sources, html, plain };
