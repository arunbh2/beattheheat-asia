// Common Shade: four short blocks read from Red Cross and Red Crescent publications on acting early in cities, in one place
// for the page that shows each and for llms-full.txt. The sourced lines and their exact words are in
// research/2026-12/city-heat-levels/claims.js; a line shows only when tools/source-gate.js found every term it rests on, and
// a block with no line left is not shown.
//   place       /paying-when-heat-strikes/#own-level           (tools/build-pages.js)
//   early       /paying-when-heat-strikes/#cooler-days           (tools/build-pages.js)
//   nepal       /countries/nepal/#city-heat-study              (tools/build-solutions.js)
//   bangladesh  /countries/bangladesh/#city-heat-study         (tools/build-solutions.js)
// Its cooling-space lines join that page's list through tools/org-lines.js ("ct").
"use strict";
const T = require("../research/2026-12/city-heat-levels/claims.js"), G = require("./source-gate.js");
const { SITE } = require("./site-origin.js");
const SHORT = { "ct-dhaka": "Bangladesh Red Crescent Society, 2021", "ct-nepalgunj": "Red Cross Red Crescent Climate Centre, 2022", "ct-rajshahi": "Red Cross Red Crescent Climate Centre, 2022" };
const label = l => `${SHORT[l.src]}, PDF p. ${l.pdf}`;
const PAY = "/paying-when-heat-strikes/";

const PLACE = {
  id: "own-level", page: PAY, h: "Why a heat level belongs to its own city",
  lede: "Three city studies by Red Cross and Red Crescent teams each propose a heat index for acting early. Side by side, they show that a level carries its own city's choices inside it.",
  rows: [["Dhaka", "Heat index 38", ["ctDhakaLevel", "ctDhakaCity"]], ["Rajshahi", "Heat index 41", ["ctRajLevel", "ctRajCity"]], ["Nepalgunj", "Heat index 47", ["ctNepLevel", "ctNepCity"]]],
  ask: "Questions for your own city",
  qs: ["Which measure of heat is already forecast here every day?", "Which station stands for the hottest wards, and what is added for the city's own heat?", "What does the level stand for: a rare day, illness, or lost pay?", "Who agreed to it, and when will it be looked at again?"],
  limit: "These are levels proposed in studies, not official warnings. A heat index is not an air temperature, and each study built its level in its own way, so the three numbers do not rank the cities and are not made to be copied."
};
const EARLY = {
  id: "cooler-days", page: PAY, h: "Acting early includes some cooler days",
  lede: "A forecast gives time before it gives certainty.",
  lines: ["ctDhakaCheck", "ctDhakaCalm", "ctDhakaSteps"],
  ours: "Our reading: it helps when those who release the money and those who receive it agree beforehand that a cooler day is an expected part of acting early. Water, shade, rest and a call to a neighbour can do some good on that day too.",
  limit: "One station, one spring, and the forecasts of 2020. The study gives the cut-off for a very hot day as 37 °C in one place and 36 °C in another. It does not describe today's forecasts, or any other city."
};
const METHOD = "The survey was short and light because of pandemic restrictions, and the pages read do not say how many people took part. The study suggests a fuller look with health records and communities.";
const NEPAL = {
  id: "city-heat-study", page: "/countries/nepal/", h: "What a city heat study adds",
  lines: ["ctNepIncome", "ctNepWards"], link: "Why Nepalgunj's heat level belongs to Nepalgunj",
  limit: `The income figures hold for that situation only: four fewer hours, six days running. They are not a season's average. ${METHOD}`
};
const BANGLADESH = {
  id: "city-heat-study", page: "/countries/bangladesh/", h: "What a city heat study adds",
  lines: ["ctRajIncome", "ctRajEvening"], link: "How Dhaka and Rajshahi each arrived at a heat level",
  limit: `The income figures hold for that situation only: four fewer hours, on three days. They are not a season's average. ${METHOD}`
};
const BLOCKS = { place: PLACE, early: EARLY, nepal: NEPAL, bangladesh: BANGLADESH };

const live = keys => keys.map(k => T.line(k)).filter(l => l && G.found(l.src, l.terms));
const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const cite = l => `<a href="${esc(T.source(l.src).url)}" rel="noopener">${esc(label(l))}</a>`;
// a row or a list shows whole or not at all: half a level, or a figure without the line that explains it, could mislead
const whole = keys => live(keys).length === keys.length;
const rows = () => PLACE.rows.filter(r => whole(r[2]));
const shown = k => k === "place" ? rows().length > 1 : whole(BLOCKS[k].lines);

const country = b => `<section class="cty-s" id="${b.id}"><h2>${esc(b.h)}</h2><div class="cty-v"><ul class="sol-list">${live(b.lines).map(l => `<li>${esc(l.text)} <span class="sol-src">${cite(l)}</span></li>`).join("")}</ul><p class="sol-note">${esc(b.limit)}</p><p><a href="${PAY}#${PLACE.id}">${esc(b.link)}</a></p></div></section>`;
const html = {
  place: () => !shown("place") ? "" : `<h3 class="rf-h3" id="${PLACE.id}">${esc(PLACE.h)}</h3>
      <p class="hub-p">${esc(PLACE.lede)}</p>
      <ul class="rf-lat">${rows().map(([c, v, k]) => `<li><b>${esc(c)}: ${esc(v.toLowerCase())}</b><span>${live(k).map(l => esc(l.text)).join(" ")}</span><small class="rf-src">${live(k).map(cite).join(" · ")}</small></li>`).join("")}</ul>
      <p class="hub-p"><b>${esc(PLACE.ask)}</b></p><ol class="hub-p">${PLACE.qs.map(q => `<li>${esc(q)}</li>`).join("")}</ol>
      <p class="rf-muted">${esc(PLACE.limit)}</p>`,
  early: () => !shown("early") ? "" : `<h3 class="rf-h3" id="${EARLY.id}">${esc(EARLY.h)}</h3>
      <p class="hub-p">${esc(EARLY.lede)}</p>
      <ul class="hub-p">${live(EARLY.lines).map(l => `<li>${esc(l.text)} <small class="rf-src">${cite(l)}</small></li>`).join("")}</ul>
      <p class="hub-p">${esc(EARLY.ours)}</p>
      <p class="rf-muted">${esc(EARLY.limit)}</p>`,
  nepal: () => shown("nepal") ? country(NEPAL) : "",
  bangladesh: () => shown("bangladesh") ? country(BANGLADESH) : ""
};
const mdLine = l => `${l.text} (${label(l)}, ${T.source(l.src).url})`;
const md = (site = SITE) => [
  ...(shown("place") ? [`## ${PLACE.h}`, `${site}${PLACE.page}#${PLACE.id}`, PLACE.lede, ...rows().map(([c, v, k]) => `- ${c}: ${v.toLowerCase()}. ${live(k).map(mdLine).join(" ")}`), `${PLACE.ask}:`, ...PLACE.qs.map(q => `- ${q}`), PLACE.limit, ""] : []),
  ...(shown("early") ? [`## ${EARLY.h}`, `${site}${EARLY.page}#${EARLY.id}`, EARLY.lede, ...live(EARLY.lines).map(l => `- ${mdLine(l)}`), EARLY.ours, EARLY.limit, ""] : []),
  ...[["nepal", "Nepal"], ["bangladesh", "Bangladesh"]].filter(([k]) => shown(k)).flatMap(([k, n]) => [`## ${n}: ${BLOCKS[k].h.toLowerCase()}`, `${site}${BLOCKS[k].page}#${BLOCKS[k].id}`, ...live(BLOCKS[k].lines).map(l => `- ${mdLine(l)}`), BLOCKS[k].limit, ""]),
].join("\n");
module.exports = { BLOCKS, html, md, shown, live };
