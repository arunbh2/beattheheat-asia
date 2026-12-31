// Common Shade: the planetary context on the homepage (#wider-picture), one text for the page (tools/build-home.js) and for
// llms-full.txt (tools/build-static.js). It says how a warming planet reaches everyday life and hands the reader on to the
// systems map and the evidence; it is not a second map. The five strands follow links that are on the map already (map: ids
// of its consequences, checked at build), and joining them to the planet is Common Shade's own synthesis, which the section
// says. The sourced lines and their exact words are in research/2026-12/planet-everyday/claims.js; a line shows only when
// tools/source-gate.js found every term it rests on.
"use strict";
const T = require("../research/2026-12/planet-everyday/claims.js"), G = require("./source-gate.js");
const SHORT = { "pe-ipcc-syr": "IPCC, 2023", "src-hi-ipcc-spm": "IPCC, 2021", "pe-overshoot": "Nature, 2024", "pe-zecmip": "Biogeosciences, 2020" };

const W = {
  id: "wider-picture", k: "The wider picture", h: "Every fraction of a degree matters",
  say: ["A warming planet changes the conditions under which our food systems, cities, economies and communities have to function.",
    "Heat does not stay in the atmosphere. It travels through the systems that sustain everyday life.",
    "Reducing emissions limits future warming. Protecting people, and strengthening the systems they rely on, can reduce the harm heat causes today. Both are essential."],
  figure: "How a warming planet reaches everyday life",
  planet: "A warming planet",
  stages: ["The hazard changes", "A system strains", "Everyday life feels it", "Protection can help"],
  // [hazard, system, everyday life, [page, protection], the map's consequences the strand follows, in order]
  strands: [
    ["Heat with drought", "Harvests shrink", "Food costs more and meals get smaller", ["/understand/food-and-agriculture/", "Protect food, from seed to plate"], ["harvests", "prices", "hunger"]],
    ["Hotter working days", "Work slows or makes people ill", "Pay is lost, and hot days are worked anyway", ["/rest-without-losing-income/", "Rest without losing income"], ["heatstroke", "lost", "informal"]],
    ["Hotter days and nights", "Cooling demand strains the grid", "The power fails when cooling matters most", ["/cooling-options/", "Cooling that suits the place"], ["demand", "power"]],
    ["Longer heatwaves", "Clinics fill quickly", "Care comes later, and illness turns severe", ["/care-through-heat/", "Care that continues through heat"], ["heatstroke", "hsys"]],
    ["Longer dry spells", "Rivers and wells run low", "Someone walks further for water", ["/cities/land-water-and-heat/", "Plan for water and shade"], ["droughts", "scarcity", "fetching"]],
  ],
  unequal: "The same hot day does not land equally. What people earn, where they live and work, and who can reach protection all shape the harm.",
  synthesis: "This picture is Common Shade's own synthesis. Not every place or hot day follows these paths. The steps come from the systems map, where each consequence lists its sources.",
  more: [
    { h: "Can we put the heat back?", keys: ["peLost", "peReverse", "peZero", "peEvery"] },
    { h: "Two kinds of cycle, two scales", keys: ["peSinks"],
      after: "In everyday life, cycles run through homes, workplaces, grids and budgets. A day's lost pay can mean working through the next hot day. The first kind is physical and planetary, over decades to centuries. The second is social and economic, and households, employers and governments can act on it directly. They are not the same process." },
  ],
  go: [["/story/#explore", "Explore the connections"], ["/evidence-map/", "Understand the evidence"]],
};

const live = keys => keys.map(T.line).filter(l => l && G.found(l.src, l.terms));
const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const cite = l => `<a href="${esc(T.source(l.src).url)}" rel="noopener">${esc(SHORT[l.src])}</a>`;
// `shows` leaves out a protection page that is switched off (tools/nav-data.js)
const shows = u => require("./nav-data.js").shows(u);

// a: the homepage's own link maker (it records each link, so a missing page stops the build)
function html(a) {
  const arrow = ' <span aria-hidden="true">→</span>', u = live(["peUnequal"])[0];
  const strand = ([hz, sys, life, [url, help]]) => `<li><span class="wp-hz"><i class="hp-vh">${esc(W.stages[0])}: </i>${esc(hz)}</span><span class="wp-sys"><i class="hp-vh">${esc(W.stages[1])}: </i>${esc(sys)}</span><span class="wp-life"><i class="hp-vh">${esc(W.stages[2])}: </i>${esc(life)}</span>${shows(url) ? `<span class="wp-help"><i class="hp-vh">${esc(W.stages[3])}: </i>${a(url, esc(help), "", "planet-help")}</span>` : ""}</li>`;
  const more = W.more.map(m => { const ls = live(m.keys); return !ls.length ? "" : `<details><summary>${esc(m.h)}</summary>${ls.map(l => `<p>${esc(l.text)} ${cite(l)}</p>`).join("")}${m.after ? `<p>${esc(m.after)}</p>` : ""}</details>`; }).join("");
  return `<section class="hp-band wp" id="${W.id}" aria-labelledby="${W.id}-h"><div class="hp-in">
<div class="wp-top"><div class="hp-head"><p class="hp-k">${esc(W.k)}</p><h2 class="hp-h" id="${W.id}-h">${esc(W.h)}</h2></div>
<div class="wp-say">${W.say.map(p => `<p>${esc(p)}</p>`).join("")}<p class="wp-go">${W.go.map(([u, t], i) => a(u, esc(t) + arrow, "hp-arrow", i ? "planet-evidence" : "planet-map")).join(" ")}</p></div></div>
<figure class="wp-fig" aria-labelledby="wp-k"><figcaption class="hp-vh" id="wp-k">${esc(W.figure)}</figcaption>
<p class="wp-planet"><svg viewBox="0 0 1000 60" preserveAspectRatio="none" aria-hidden="true" focusable="false"><path d="M0 59Q500 -55 1000 59"/></svg><span>${esc(W.planet)}</span></p>
<ol class="wp-stages" aria-hidden="true">${W.stages.map(s => `<li>${esc(s)}</li>`).join("")}</ol>
<ul class="wp-strands">${W.strands.map(strand).join("")}</ul></figure>
<p class="wp-note">${esc(W.unequal)}${u ? ` ${esc(u.text)} ${cite(u)}` : ""}</p>
<p class="wp-note wp-note--s">${esc(W.synthesis)}</p>
<div class="wp-more">${more}</div>
</div></section>`;
}

function md(SITE) {
  const c = l => `${l.text} (${T.source(l.src).title}, ${T.source(l.src).publisher}, ${T.source(l.src).year}: ${T.source(l.src).url})`, u = live(["peUnequal"])[0];
  return [`## ${W.h}: how a warming planet reaches everyday life`, `${SITE}/#${W.id}`, "", ...W.say, "", `${W.figure}:`,
    ...W.strands.map(([hz, sys, life, [url, help]]) => `- ${hz}. ${sys}. ${life}.${shows(url) ? ` ${W.stages[3]}: ${help} (${SITE}${url}).` : ""}`),
    `${W.unequal}${u ? " " + c(u) : ""}`, W.synthesis,
    ...W.more.map(m => { const ls = live(m.keys); return ls.length ? `${m.h} ${ls.map(c).join(" ")}${m.after ? " " + m.after : ""}` : ""; }).filter(Boolean)].join("\n");
}
module.exports = { W, LINES: T.LINES, html, md, live };
