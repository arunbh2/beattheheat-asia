// Heat on construction sites (/construction-heat/) and its worksheet (/construction-heat/worksheet/), built by the
// shared setting playbook (tools/setting-playbook.js) from tools/construction-heat-text.js (shared with llms-full.txt)
// and the checked batch research/2026-12/construction-heat. A passage whose claims did not all pass is shortened or left
// out and named in the build log; a record with no checked evidence shows as a proposal requiring validation.
// Called by tools/build-pages.js; md() by tools/build-static.js.
"use strict";
const ORIGIN = require("./site-origin.js");
const path = require("path");
const PB = require("./setting-playbook.js");
const T = require("./construction-heat-text.js");
const BATCH = path.join(__dirname, "..", "research", "2026-12", "construction-heat");
// readers see the public page; the checker read the full text behind it
const PUBLIC = Object.fromEntries(require(path.join(BATCH, "claims.json")).sources.filter(s => s.public).map(s => [s.key, s.public]));

module.exports = function constructionHeat(ctx) {
  const { esc } = ctx;
  PB.build(ctx, {
    T, batch: BATCH, PUBLIC, ev: "all", name: "construction heat", leftWord: "shortened or left out",
    sections: ["opening", "understand", "plan", "health", "library", "assess", "evidence"],
    understand: { n: "01", kicker: "Understand site heat", h: "Seven things set a construction worker's heat load", fallback: true,
      claims: () => T.UNDERSTAND.factors.flatMap(f => f.claims || []) },
    plan: { n: "02", kicker: "Explore a site", h: "Walk through a building site",
      p: "Choose a zone on the plan to see where heat comes from there, how hard the work is, who works there, what to ask and what to measure.",
      tag: "Illustrative site plan, not a survey", planClass: "fh-plan ch-plan", zonePrefix: "ch-zone--",
      aria: "Plan of an illustrative building site: choose a zone",
      note: "The slab and scaffolds rise above the yard; welding sits beside it; the camp is next to the site, and water, toilets and rest serve everyone. The same zones are listed below in full.",
      who: z => `<h4>Work and duration</h4><p>${esc(z.intensity)}</p><h4>Who works here</h4><p>${esc(z.who)}</p>`, askH: "Ask the workers" },
    health: ({ kicker, all, srcFold }) => {
      const H = T.HEALTH, dims = H.dims.filter(d => !d.claims || all(d.claims));
      return `
  <section class="container fh-sec" id="health" aria-labelledby="fh-health-h">
    ${kicker("03", "Health and equity")}
    <h2 class="hub-h" id="fh-health-h">What heat does on sites, and why it is unequal</h2>
    <p>${esc(H.intro)}</p>
    <div class="fh-kinds">${H.split.map(s => `<div class="cs-card"><p class="cs-note__label">${esc(s.t)}</p><p>${esc(s.d)}</p></div>`).join("")}</div>
    <ul class="fh-women">${dims.map(d => `<li id="equity-${esc(d.id)}"><h4>${esc(d.t)}</h4><p>${esc(d.d)}</p></li>`).join("")}</ul>
    <div class="cs-note fh-agency"><p class="cs-note__label">Protection without lost pay or lost jobs</p><p>${esc(H.agency.replace(/^Protection without lost pay or lost jobs\.\s*/, ""))}</p></div>
    <p class="fh-small">More on who heat reaches, and why: <a href="/heat-health-and-equity/">Heat, health and the ability to act</a> · <a href="/act/workplace-heat-law/">Workplace heat law in Asia</a> · <a href="/who-is-at-risk/">Who heat hits hardest</a>.</p>
    ${srcFold(dims.flatMap(d => d.claims || []))}
  </section>`; },
    rec: { where: "Sites and tasks", upfrontNone: "No equipment to buy. Time, pay and planning: local costing needed.", voice: "Workers' part",
      equityAlways: true, claimText: true, gapLine: true, cycles: true },
    finder: { look: "Measures to look at", next: "Find out next" },
    libIntro: () => `${T.RECORDS.length} measures in ${T.FAMILIES.length} families, each with what it addresses, how it works, when it fits, what it needs, who runs it, and the kind of evidence behind it. Where this page has no checked source for a measure, the record says so and is marked a proposal requiring validation.`,
    examples: { n: "05", kicker: "Worked examples", org: "Client, contractor and worker arrangements",
      intro: "Each follows the same path: what was observed, what is still unknown, candidate measures, the arrangements among the client, contractors, welfare boards and workers that make them usable, and how to check they worked." },
    worksheetPanel: ({ kicker }) => `<div class="fh-ws cs-panel" id="worksheet">
      ${kicker("06", "Walk the site together")}
      <h3 class="fh-h3">The worksheet: a heat check on one page</h3>
      <p>${esc(T.WORKSHEET.lede)}</p>
      <p><a class="btn" href="/${T.WORKSHEET.slug}/">Open the worksheet to print</a></p>
    </div>`,
    gaps: { before: ({ shown }) => shown({ claims: T.GAPS_CONTEXT.claims }) ? `<p>${esc(T.GAPS_CONTEXT.text)}</p>` : "",
      after: ({ srcFold }) => `${srcFold(T.GAPS_CONTEXT.claims, "Sources for the reviews")}
    <p>Where studies stand cycle by cycle: <a href="/evidence-map/">the evidence map</a>.</p>`,
      emptyNote: "No source has passed the check yet; until one does, every record here reads as a proposal requiring validation.",
      foot: `Found something we missed, or tried one of these measures on a site? <a href="/join/">Tell us through the join form</a>.` },
    related: [
      ["/act/workplace-heat-law/", "Workplace heat law in Asia", "what rules say about heat at work, country by country"],
      ["/factory-heat/", "Heat inside factories", "the same approach for indoor work"],
      ["/market-heat/", "Heat in markets and street vending", "the same approach for open markets"],
      ["/practical-actions/#work", "Practical actions at work", "water, breaks, warnings and income in heat"],
      ["/heat-tools/?decision=protect_workers", "Heat Tool Finder: plan worker protection", "apps and guidance, each with its limits"],
      ["/social-protection/", "Who could help a household through a hot season", "income protection when heat stops work"],
      ["/plan/", "Plan a response", "the planning workbook"]],
    opts: { key: "ch-shortlist", where: "Sites and tasks", start: T.ZONES[0].id },
    css: "construction.css",
    worksheet: () => {
      const WS = T.WORKSHEET;
      return { title: "Walk the site together", desc: "A one-page printable heat check for construction workers, contractors, unions and inspectors: six quick checks, a protection check before any change, and three steps for the next 30 days.", body: `
  <section class="container fhw mhw" aria-labelledby="fhw-h">
    <p class="fhw-back no-print"><a href="/${T.SLUG}/#worksheet">← Back to Heat on construction sites</a> · <button type="button" class="btn" onclick="window.print()">Print this worksheet</button></p>
    <h1 class="fhw-h" id="fhw-h">${esc(WS.title)}</h1>
    <p class="fhw-line">Site: ______________________ · Date and time: ____________ · Walked with: ______________________</p>
    <p class="fhw-lede">${esc(WS.lede)}</p>
    <section class="fhw-part"><h2>1. Six quick checks across the site</h2>
      <table class="fhw-t fhw-grid"><thead><tr><th scope="col">What to look at together</th><th scope="col">Questions to ask workers</th><th scope="col">What we saw or heard</th><th scope="col">What gets in the way (pay, schedule, contract, space)</th></tr></thead>
      <tbody>${WS.checks.map(c => `<tr><th scope="row">${esc(c.t)}</th><td class="mhw-q">${esc(c.q)}</td><td></td><td></td></tr>`).join("")}</tbody></table></section>
    <section class="fhw-part"><h2>2. Protection check before any change starts</h2>
      <ul class="fhw-checks">${WS.protect.map(c => `<li><span class="fhw-box" aria-hidden="true"></span>${esc(c)}</li>`).join("")}</ul></section>
    <section class="fhw-part"><h2>3. Three practical steps for the next 30 days</h2>
      <table class="fhw-t fhw-grid"><thead><tr>${WS.steps.map(c => `<th scope="col">${esc(c)}</th>`).join("")}</tr></thead><tbody>${[1, 2, 3].map(n => `<tr><td>${n}.</td>${"<td></td>".repeat(WS.steps.length - 1)}</tr>`).join("")}</tbody></table></section>
    <p class="fhw-note">${esc(WS.note)} Source: ${ORIGIN.HOST}/${T.SLUG}/</p>
  </section>` };
    },
    summary: ({ used, evRows }) => `Heat on construction sites: ${T.RECORDS.length} measures, ${T.ZONES.length} zones, ${used.size} checked statements from ${evRows.length} sources`,
  });
};

module.exports.md = function md(SITE) { const { OK } = PB.load(BATCH, PUBLIC); return T.md(SITE, OK); };
module.exports.evidenceOf = (r, OK) => PB.evidenceOf(r, OK, "all");
