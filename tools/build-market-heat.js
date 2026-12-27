// Heat in markets and street vending (/market-heat/) and its worksheet (/market-heat/worksheet/), built by the shared
// setting playbook (tools/setting-playbook.js) from tools/market-heat-text.js (shared with llms-full.txt) and the checked
// batch research/2026-11/market-heat. A passage whose claims did not all pass is left out or shortened, and named in the
// build log. This file holds only what the market guide has and the others do not: the time-of-day switch, health by
// dimension with alternative wordings, the cycles each measure touches, its own stylesheet and shortlist key, and its
// one-page worksheet. Called by tools/build-pages.js; md() by tools/build-static.js.
"use strict";
const ORIGIN = require("./site-origin.js");
const path = require("path");
const PB = require("./setting-playbook.js");
const T = require("./market-heat-text.js");
const BATCH = path.join(__dirname, "..", "research", "2026-11", "market-heat");

module.exports = function marketHeat(ctx) {
  const { esc } = ctx;
  PB.build(ctx, {
    T, batch: BATCH, ev: "all", name: "market heat", leftWord: "shortened or left out",
    sections: ["opening", "understand", "plan", "health", "library", "assess", "evidence"],
    understand: { n: "01", kicker: "Understand market heat", h: "Seven things set a vendor's or porter's heat load", fallback: true,
      claims: () => T.UNDERSTAND.factors.flatMap(f => f.claims || []) },
    plan: { n: "02", kicker: "Explore a market", h: "Walk through an open street market",
      p: "Choose a zone on the plan to see where heat comes from there, who works or waits there, what to ask and what to measure.",
      tag: "Illustrative market plan, not a survey",
      timebar: `<div class="fh-timebar" role="group" aria-label="Time of day" hidden><span class="fh-timebar__l">Show the market</span> <button type="button" class="fh-btn" data-time-set="peak" aria-pressed="true">At peak midday (13:30)</button> <button type="button" class="fh-btn" data-time-set="edge" aria-pressed="false">At the edges of the day (07:00 and 17:30)</button></div>`,
      planClass: "fh-plan mh-plan", zonePrefix: "mh-zone--", aria: "Plan of an illustrative street market: choose a zone",
      note: "The produce row runs down the middle, with the loading bay at its back and the waiting edge on the road side; water, toilets and a nearby room serve everyone. The same zones are listed below in full.",
      when: z => `
        <p class="mh-when" data-time="peak"><b>Around 13:30:</b> ${esc(z.time.peak)}</p>
        <p class="mh-when" data-time="edge"><b>At the edges of the day:</b> ${esc(z.time.edge)}</p>`,
      who: z => `<h4>Who works or waits here</h4><p>${esc(z.who)}</p>`, askH: "Ask the vendors and porters" },
    health: ({ kicker, all, srcFold }) => {
      const H = T.HEALTH;
      const dimText = d => (!d.claims || all(d.claims)) ? { d: d.d, claims: d.claims || [] } : (d.alt && all(d.alt.claims)) ? d.alt : null;
      const dims = H.dims.map(d => Object.assign({ id: d.id, t: d.t }, dimText(d) || {})).filter(d => d.d);
      return `
  <section class="container fh-sec" id="health" aria-labelledby="fh-health-h">
    ${kicker("03", "Health and equity")}
    <h2 class="hub-h" id="fh-health-h">What heat does in markets, and why it is unequal</h2>
    <p>${esc(H.intro)}</p>
    <div class="fh-kinds">${H.split.map(s => `<div class="cs-card"><p class="cs-note__label">${esc(s.t)}</p><p>${esc(s.d)}</p></div>`).join("")}</div>
    <ul class="fh-women">${dims.map(d => `<li id="equity-${esc(d.id)}"><h4>${esc(d.t)}</h4><p>${esc(d.d)}</p></li>`).join("")}</ul>
    <div class="cs-note fh-agency"><p class="cs-note__label">Protection without eviction or lost turns</p><p>${esc(H.agency.replace(/^Protection without eviction or lost turns\.\s*/, ""))}</p></div>
    <p class="fh-small">More on who heat reaches, and why: <a href="/heat-health-and-equity/">Heat, health and the ability to act</a> · <a href="/intersections/">Intersections</a> · <a href="/who-is-at-risk/">Who heat hits hardest</a>.</p>
    ${srcFold(dims.flatMap(d => d.claims || []))}
  </section>`; },
    rec: { where: "Market types and settings", upfrontNone: "No equipment to buy. Time and coordination: local costing needed.", voice: "Vendors' and porters' part",
      equityAlways: true, claimText: true, gapLine: true, cycles: true },
    finder: { look: "Measures to look at", next: "Find out next" },
    libIntro: () => `${T.RECORDS.length} measures in ${T.FAMILIES.length} families, each with what it addresses, how it works, when it fits, what it needs, who runs it, and the kind of evidence behind it. Where this page has no checked source for a measure, the record says so and is marked a proposal requiring validation.`,
    examples: { n: "05", kicker: "Worked examples", org: "Market, city and association arrangements",
      intro: "Each follows the same path: what was observed, what is still unknown, candidate measures, the arrangements among the market, the city and vendors' associations that make them usable, and how to check they worked." },
    worksheetPanel: ({ kicker }) => `<div class="fh-ws cs-panel" id="worksheet">
      ${kicker("06", "Walk the market together")}
      <h3 class="fh-h3">The worksheet: a heat check on one page</h3>
      <p>${esc(T.WORKSHEET.lede)}</p>
      <p><a class="btn" href="/${T.WORKSHEET.slug}/">Open the worksheet to print</a></p>
    </div>`,
    gaps: { after: () => `<p>Where studies stand cycle by cycle: <a href="/evidence-map/">the evidence map</a>.</p>`,
      emptyNote: "No source has passed the check yet; until one does, every record here reads as a proposal requiring validation.",
      foot: `Found something we missed, or tried one of these measures in a market? <a href="/join/">Tell us through the join form</a>.` },
    related: [
      ["/practical-actions/#market", "Practical actions in markets and neighbourhoods", "the heat-resilient market sketch and its cards"],
      ["/factory-heat/", "Heat inside factories", "the same approach for indoor work"],
      ["/shared-heat/", "Who shares the heat", "one market followed through a hot season"],
      ["/intersections/", "Intersections", "same heat, different lives: a note and a game"],
      ["/who-is-at-risk/", "Who heat hits hardest", "the barriers behind unequal heat"],
      ["/social-protection/", "Who could help a household through a hot season", "income protection when heat stops work"],
      ["/plan/", "Plan a response", "the planning workbook"]],
    opts: { key: "mh-shortlist", where: "Market types and settings", start: T.ZONES[0].id },
    css: "market.css",
    worksheet: () => {
      const WS = T.WORKSHEET;
      return { title: "Walk the market together", desc: "A one-page printable heat check for vendor associations, women's collectives, market committees and ward teams: six quick checks, a protection check before any upgrade, and three steps for the next 30 days.", body: `
  <section class="container fhw mhw" aria-labelledby="fhw-h">
    <p class="fhw-back no-print"><a href="/${T.SLUG}/#worksheet">← Back to Heat in markets and street vending</a> · <button type="button" class="btn" onclick="window.print()">Print this worksheet</button></p>
    <h1 class="fhw-h" id="fhw-h">${esc(WS.title)}</h1>
    <p class="fhw-line">Market, street or ward: ______________________ · Date and time: ____________ · Walked with: ______________________</p>
    <p class="fhw-lede">${esc(WS.lede)}</p>
    <section class="fhw-part"><h2>1. Six quick checks across the market</h2>
      <table class="fhw-t fhw-grid"><thead><tr><th scope="col">What to look at together</th><th scope="col">Questions to ask vendors and porters</th><th scope="col">What we saw or heard</th><th scope="col">What gets in the way (fees, locks, wind, rent, eviction fear)</th></tr></thead>
      <tbody>${WS.checks.map(c => `<tr><th scope="row">${esc(c.t)}</th><td class="mhw-q">${esc(c.q)}</td><td></td><td></td></tr>`).join("")}</tbody></table></section>
    <section class="fhw-part"><h2>2. Protection check before any upgrade starts</h2>
      <ul class="fhw-checks">${WS.protect.map(c => `<li><span class="fhw-box" aria-hidden="true"></span>${esc(c)}</li>`).join("")}</ul></section>
    <section class="fhw-part"><h2>3. Three practical steps for the next 30 days</h2>
      <table class="fhw-t fhw-grid"><thead><tr>${WS.steps.map(c => `<th scope="col">${esc(c)}</th>`).join("")}</tr></thead><tbody>${[1, 2, 3].map(n => `<tr><td>${n}.</td>${"<td></td>".repeat(WS.steps.length - 1)}</tr>`).join("")}</tbody></table></section>
    <p class="fhw-note">${esc(WS.note)} Source: ${ORIGIN.HOST}/${T.SLUG}/</p>
  </section>` };
    },
    summary: ({ used, evRows }) => `Heat in markets and street vending: ${T.RECORDS.length} measures, ${T.ZONES.length} zones, ${used.size} checked statements from ${evRows.length} sources`,
  });
};

module.exports.md = function md(SITE) { const { OK } = PB.load(BATCH); return T.md(SITE, OK); };
module.exports.evidenceOf = (r, OK) => PB.evidenceOf(r, OK, "all");
