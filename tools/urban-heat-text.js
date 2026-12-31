// Common Shade: five short blocks read from original publications on urban heat, in one place for the page that shows each
// and for llms-full.txt. The sourced lines and their exact words are in research/2026-12/urban-heat-originals/claims.js; a
// line shows only when tools/source-gate.js found every term it rests on, and a block with no line left is not shown.
//   cooling      /cooling-options/#passive-when       (tools/build-static.js)
//   plan-others  /plan/#other-plans                   (tools/build-static.js, <!--sh:plan-others--> markers)
//   plan-results /plan/#money-to-people               (tools/build-static.js, <!--sh:plan-results--> markers)
//   benefit      /heat-economic-risk/#benefit-figure  (tools/build-heat-reports.js)
//   schools      /solutions/together/#school-roles    (tools/build-solutions.js)
"use strict";
const T = require("../research/2026-12/urban-heat-originals/claims.js"), G = require("./source-gate.js");
const { SITE } = require("./site-origin.js");
const ok = l => G.found(l.src, l.terms);
const SHORT = { "uh-oxfam-passive": "Oxfam and ADAPT", "uh-wb-lac": "World Bank, Latin America", "uh-pirs-heat": "Heat scorecard guidebook", "uh-apa-heat": "American Planning Association", "uh-wb-eca": "World Bank, Europe and Central Asia",
  "st-econ-adaptation": "Health Economics Review, 2026", "uh-econ-full": "Health Economics Review, 2026, full text", "uh-wb-handbook": "World Bank handbook", "uh-cdri-schools": "CDRI, Heat smart schools", "uh-fao-unjust": "FAO, 2024" };
const label = l => `${SHORT[l.src]}${l.pdf ? `, PDF p. ${l.pdf}` : ""}`;

const COOLING = {
  id: "passive-when", h: "When each measure helps, and when it can hold heat in",
  lede: "The same measure can cool one building and warm another. Three things to check first: the climate, whether night air can come in, and whether an air conditioner is running.",
  yes: "Helps most", no: "Can do little, or make it hotter",
  rows: [
    ["Insulation in walls and roof", ["uhInsGood"], ["uhInsBad", "uhInsHumid"]],
    ["Heavy walls and floors that store heat", ["uhMassGood"], ["uhMassBad", "uhMassHumid"]],
    ["Opening up at night", ["uhNightGood"], ["uhNightBad"]],
    ["Cooling with water", ["uhEvapGood"], ["uhEvapBad", "uhEvapHumid"]],
    ["White or reflective paint", ["uhPaintGood"], ["uhPaintBad"]],
    ["Shades and covers", ["uhCoverGood"], ["uhCoverBad"]],
    ["Reflective paving", ["uhPaveGood"], ["uhPaveBad"]],
  ],
  limit: "Each figure comes from one building, shelter or study, so it shows direction, not what another building will do. The figures are air temperatures, not health results, and they do not add up. A thermometer in the room, day and night, before and after, is the local test."
};
const PLAN_OTHERS = {
  id: "other-plans", h: "Do the city's other plans cool it, warm it, or say nothing?",
  lede: "A heat plan shares the city with plans for land, roads, housing, water and buildings. Reading them side by side starts with a list and a ward map.",
  qs: ["Which plans decide where buildings, roads, trees and water go, and does each one mention heat?", "For each rule or project: will it cool the place, warm it, or do the words not say?", "Put the cooling ones on a ward map. Do they reach the hottest wards, and the homes with least protection?", "Where two plans pull in different directions, who can settle it, and when is each one next revised?"],
  evidence: ["uhPirsHow", "uhPirsBoston", "uhPirsUnknown", "uhApaTogether"],
  limit: "This reads what plans say, not what was built or whether anyone was cooler. The cities that tried it are in the United States."
};
const PLAN_RESULTS = {
  id: "money-to-people", h: "From money spent to people protected",
  lede: "A painted roof is not yet a cooler night. Four links join a budget to a life, and each needs its own record.",
  chain: [["What went in", "money released, staff days, water"], ["What was delivered", "roofs painted, water points open, shade put up"], ["What changed for people", "a cooler room at night, a break that was taken, an alert that was acted on"], ["What it adds up to", "fewer people falling ill or dying, fewer days of pay lost"]],
  ask: "For each link: who holds the record, how often is it collected, and who sees it? If only the first two have an answer, the plan can show activity, not protection.",
  evidence: ["uhChainWhen", "uhChainWhat"]
};
const BENEFIT = {
  id: "benefit-figure", h: "How to read a benefit figure",
  lede: "\"Every 1 spent returns 10\" can be true and still mislead. Six questions to ask before a figure goes into a budget note.",
  qs: [["How wide is the range?", ["uhBenRange"]], ["What is being valued?", ["uhBenValued"]], ["Over how many years?", ["uhBenWhen"]], ["Whose saving is it?", ["uhBenWhose"]], ["What came out below 1?", ["uhBenMixed", "uhBenGrid"]], ["Was it measured or modelled?", ["uhBenModel"]]],
  limit: "A ratio above 1 means the study counted more benefit than cost. It is not a return that a city or an investor can expect, and figures from different studies cannot be ranked against each other."
};
const SCHOOLS = {
  id: "school-roles", h: "Who does what before, during and after heat",
  lede: "A school's heat plan works through people, inside and outside the gate. These roles are shortened from guidance by the Coalition for Disaster Resilient Infrastructure.",
  parts: [["Before the hot season", ["uhSchLead", "uhSchTeachB", "uhSchParB", "uhSchCityB"]], ["On hot days", ["uhSchTeachD", "uhSchStuD", "uhSchParD", "uhSchCityD"]], ["Afterwards", ["uhSchAfter"]]],
  limit: "These are practices the guidance recommends. It does not report a test of whether they reduced illness or missed lessons."
};

const live = keys => keys.map(k => T.line(k)).filter(l => l && ok(l));
const shown = { cooling: () => COOLING.rows.some(r => live(r[1]).length && live(r[2]).length), "plan-others": () => live(PLAN_OTHERS.evidence).length > 0, "plan-results": () => live(PLAN_RESULTS.evidence).length > 0, benefit: () => BENEFIT.qs.some(q => live(q[1]).length), schools: () => SCHOOLS.parts.some(p => live(p[1]).length) };
const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const cite = l => `<a href="${esc(T.source(l.src).url)}" rel="noopener">${esc(label(l))}</a>`;
// lines that follow one another from one page of one source share a single link
const flow = ls => ls.map((l, i) => esc(l.text) + (ls[i + 1] && label(ls[i + 1]) === label(l) ? "" : ` ${cite(l)}`)).join(" ");

const html = {
  cooling: () => !shown.cooling() ? "" : `<h2 id="${COOLING.id}">${esc(COOLING.h)}</h2><p>${esc(COOLING.lede)}</p>${COOLING.rows.filter(r => live(r[1]).length && live(r[2]).length).map(r => `<h3>${esc(r[0])}</h3><p><strong>${COOLING.yes}:</strong> ${flow(live(r[1]))}</p><p><strong>${COOLING.no}:</strong> ${flow(live(r[2]))}</p>`).join("")}<p class="meta">${esc(COOLING.limit)}</p>`,
  "plan-others": () => !shown["plan-others"]() ? "" : `<section class="container sh-plan" id="${PLAN_OTHERS.id}" aria-labelledby="${PLAN_OTHERS.id}-h"><h2 class="h3" id="${PLAN_OTHERS.id}-h">${esc(PLAN_OTHERS.h)}</h2><p>${esc(PLAN_OTHERS.lede)}</p><ol>${PLAN_OTHERS.qs.map(q => `<li>${esc(q)}</li>`).join("")}</ol><p>${flow(live(PLAN_OTHERS.evidence))}</p><p>${esc(PLAN_OTHERS.limit)}</p></section>`,
  "plan-results": () => !shown["plan-results"]() ? "" : `<section class="container sh-plan" id="${PLAN_RESULTS.id}" aria-labelledby="${PLAN_RESULTS.id}-h"><h2 class="h3" id="${PLAN_RESULTS.id}-h">${esc(PLAN_RESULTS.h)}</h2><p>${esc(PLAN_RESULTS.lede)}</p><ol>${PLAN_RESULTS.chain.map(([t, d]) => `<li><b>${esc(t)}:</b> ${esc(d)}.</li>`).join("")}</ol><p>${esc(PLAN_RESULTS.ask)}</p><p>${flow(live(PLAN_RESULTS.evidence))}</p></section>`,
  benefit: () => !shown.benefit() ? "" : `<section class="br-s" id="${BENEFIT.id}"><h2>${esc(BENEFIT.h)}</h2><p class="br-lede">${esc(BENEFIT.lede)}</p><ul class="br-ex">${BENEFIT.qs.filter(q => live(q[1]).length).map(q => `<li><b>${esc(q[0])}</b> ${flow(live(q[1]))}</li>`).join("")}</ul><p>${esc(BENEFIT.limit)}</p></section>`,
  schools: () => !shown.schools() ? "" : `<section id="${SCHOOLS.id}" aria-labelledby="${SCHOOLS.id}-h"><h3 class="sol-pw-h" id="${SCHOOLS.id}-h">${esc(SCHOOLS.h)}</h3><p class="sol-gp">${esc(SCHOOLS.lede)}</p>${SCHOOLS.parts.filter(p => live(p[1]).length).map(p => `<p class="sol-gp"><b>${esc(p[0])}</b></p><ul class="sol-gp">${live(p[1]).map(l => `<li>${esc(l.text)}</li>`).join("")}</ul>`).join("")}<p class="sol-gp">${esc(SCHOOLS.limit)} ${[...new Map(SCHOOLS.parts.flatMap(p => live(p[1])).map(l => [l.src, l])).values()].map(l => `<a href="${esc(T.source(l.src).url)}" rel="noopener">${esc(SHORT[l.src])}, 2025 (PDF, p. 18 and 30 to 33)</a>`).join("")}</p></section>`,
};
// solution records whose result turns on these conditions: a pointer under the card; the record's own words stay as they are
const RECORDS = ["passive_roof_bulk_insulation", "passive_thermal_mass", "passive_night_flushing", "passive_cool_roof_coating", "active_direct_evaporative_cooler"];
const POINTER = "Does it suit this climate and this building?";
const recordNote = id => RECORDS.includes(id) && shown.cooling() ? `<p class="sol-caveat"><b>${POINTER}</b> <a href="/cooling-options/#${COOLING.id}">${esc(COOLING.h)}</a>.</p>` : "";

const mdFlow = ls => ls.map(l => `${l.text} (${label(l)}, ${T.source(l.src).url})`).join(" ");
const md = (site = SITE) => [
  ...(shown.cooling() ? [`## ${COOLING.h}`, `${site}/cooling-options/#${COOLING.id}`, COOLING.lede, ...COOLING.rows.filter(r => live(r[1]).length && live(r[2]).length).map(r => `- ${r[0]}. ${COOLING.yes}: ${mdFlow(live(r[1]))} ${COOLING.no}: ${mdFlow(live(r[2]))}`), COOLING.limit, ""] : []),
  ...(shown["plan-others"]() ? [`## ${PLAN_OTHERS.h}`, `${site}/plan/#${PLAN_OTHERS.id}`, PLAN_OTHERS.lede, ...PLAN_OTHERS.qs.map(q => `- ${q}`), mdFlow(live(PLAN_OTHERS.evidence)), PLAN_OTHERS.limit, ""] : []),
  ...(shown["plan-results"]() ? [`## ${PLAN_RESULTS.h}`, `${site}/plan/#${PLAN_RESULTS.id}`, PLAN_RESULTS.lede, ...PLAN_RESULTS.chain.map(([t, d]) => `- ${t}: ${d}.`), PLAN_RESULTS.ask, mdFlow(live(PLAN_RESULTS.evidence)), ""] : []),
  ...(shown.benefit() ? [`## ${BENEFIT.h}`, `${site}/heat-economic-risk/#${BENEFIT.id}`, BENEFIT.lede, ...BENEFIT.qs.filter(q => live(q[1]).length).map(q => `- ${q[0]} ${mdFlow(live(q[1]))}`), BENEFIT.limit, ""] : []),
  ...(shown.schools() ? [`## Schools: ${SCHOOLS.h.toLowerCase()}`, `${site}/solutions/together/#${SCHOOLS.id}`, SCHOOLS.lede, ...SCHOOLS.parts.filter(p => live(p[1]).length).flatMap(p => [`${p[0]}:`, ...live(p[1]).map(l => `- ${l.text} (${label(l)}, ${T.source(l.src).url})`)]), SCHOOLS.limit] : []),
].join("\n");
// who is at risk: what the income figures beside a group cover, shown after that group's own facts
const atRisk = id => id === "women" ? live(["uhFaoWomen"]).map(l => ({ fact: l.text, source: { label: label(l), url: T.source(l.src).url } }))
  : id === "farmers" ? live(["uhFaoPoor"]).map(l => ({ fact: l.text, source: { label: label(l), url: T.source(l.src).url } })) : [];

const BLOCKS = { cooling: COOLING, "plan-others": PLAN_OTHERS, "plan-results": PLAN_RESULTS, benefit: BENEFIT, schools: SCHOOLS };
module.exports = { BLOCKS, RECORDS, html, md, recordNote, atRisk, shown, live, SITE };
