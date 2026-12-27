// Heat at brick kilns (/kiln-heat/) and its worksheet (/kiln-heat/worksheet/), built by the shared setting playbook
// (tools/setting-playbook.js) from tools/kiln-heat-text.js (shared with llms-full.txt) and the checked batch
// research/2026-12/kiln-heat. Kiln work is seasonal, migrant and often family work paid by the count, so every
// measure is read for lost earnings and for children; no kiln, owner, contractor or person is named. A passage whose claims did not all pass is shortened or left
// out and named in the build log; a record with no checked evidence shows as a proposal requiring validation.
// Called by tools/build-pages.js; md() by tools/build-static.js.
"use strict";
const ORIGIN = require("./site-origin.js");
const path = require("path");
const PB = require("./setting-playbook.js");
const T = require("./kiln-heat-text.js");
const BATCH = path.join(__dirname, "..", "research", "2026-12", "kiln-heat");
// readers see the public page; the checker read the full text behind it
const PUBLIC = Object.fromEntries(require(path.join(BATCH, "claims.json")).sources.filter(s => s.public).map(s => [s.key, s.public]));

module.exports = function kilnHeat(ctx) {
  const { esc } = ctx;
  PB.build(ctx, {
    T, batch: BATCH, PUBLIC, ev: "all", name: "kiln heat", leftWord: "shortened or left out",
    sections: ["opening", "understand", "plan", "health", "library", "assess", "evidence"],
    understand: { n: "01", kicker: "Understand kiln heat", h: "Seven things set a kiln worker's heat load", fallback: true,
      claims: () => T.UNDERSTAND.factors.flatMap(f => f.claims || []) },
    plan: { n: "02", kicker: "Explore a kiln", h: "Walk through a brick kiln",
      p: "Choose a zone on the plan to see where heat comes from there, how hard the work is, who works there, what to ask and what to measure.",
      tag: "Illustrative kiln plan, not a survey", planClass: "fh-plan kh-plan", zonePrefix: "kh-zone--",
      aria: "Plan of an illustrative brick kiln: choose a zone",
      note: "Clay is dug and moulded on open ground, bricks dry in rows, carriers take them to the kiln, and the firing top sits above it; the workers' huts stand at the edge, and water, toilets and first aid serve everyone. The same zones are listed below in full.",
      who: z => `<h4>Work and duration</h4><p>${esc(z.intensity)}</p><h4>Who works here</h4><p>${esc(z.who)}</p>`, askH: "Ask the workers" },
    health: ({ kicker, all, srcFold }) => {
      const H = T.HEALTH, dims = H.dims.filter(d => !d.claims || all(d.claims));
      return `
  <section class="container fh-sec" id="health" aria-labelledby="fh-health-h">
    ${kicker("03", "Health and equity")}
    <h2 class="hub-h" id="fh-health-h">What heat does at kilns, and why it is unequal</h2>
    <p>${esc(H.intro)}</p>
    <div class="fh-kinds">${H.split.map(s => `<div class="cs-card"><p class="cs-note__label">${esc(s.t)}</p><p>${esc(s.d)}</p></div>`).join("")}</div>
    <ul class="fh-women">${dims.map(d => `<li id="equity-${esc(d.id)}"><h4>${esc(d.t)}</h4><p>${esc(d.d)}</p></li>`).join("")}</ul>
    <div class="cs-note fh-agency"><p class="cs-note__label">Protection without lost earnings</p><p>${esc(H.agency.replace(/^Protection without lost earnings\.\s*/, ""))}</p></div>
    <p class="fh-small">More on who heat reaches, and why: <a href="/heat-health-and-equity/">Heat, health and the ability to act</a> · <a href="/act/workplace-heat-law/">Workplace heat law in Asia</a> · <a href="/intersections/">Intersections</a> · <a href="/who-is-at-risk/">Who heat hits hardest</a>.</p>
    ${srcFold(dims.flatMap(d => d.claims || []))}
  </section>`; },
    rec: { where: "Kiln tasks", upfrontNone: "No equipment to buy. Time, pay and planning: local costing needed.", voice: "Workers' and families' part",
      equityAlways: true, claimText: true, gapLine: true, cycles: true },
    finder: { look: "Measures to look at", next: "Find out next" },
    libIntro: () => `${T.RECORDS.length} measures in ${T.FAMILIES.length} families, each with what it addresses, how it works, when it fits, what it needs, who runs it, and the kind of evidence behind it. Where this page has no checked source for a measure, the record says so and is marked a proposal requiring validation.`,
    examples: { n: "05", kicker: "Worked examples", org: "Kiln, family and local service arrangements",
      intro: "Each follows the same path: what was observed, what is still unknown, candidate measures, the arrangements among the kiln, the families, labour departments, schools and clinics that make them usable, and how to check they worked." },
    worksheetPanel: ({ kicker }) => `<div class="fh-ws cs-panel" id="worksheet">
      ${kicker("06", "Walk the kiln together")}
      <h3 class="fh-h3">The worksheet: a heat check on one page</h3>
      <p>${esc(T.WORKSHEET.lede)}</p>
      <p><a class="btn" href="/${T.WORKSHEET.slug}/">Open the worksheet to print</a></p>
    </div>`,
    gaps: { before: ({ shown }) => shown({ claims: T.GAPS_CONTEXT.claims }) ? `<p>${esc(T.GAPS_CONTEXT.text)}</p>` : "",
      after: ({ srcFold }) => `${srcFold(T.GAPS_CONTEXT.claims, "Sources for the reviews")}
    <p>Where studies stand cycle by cycle: <a href="/evidence-map/">the evidence map</a>.</p>`,
      emptyNote: "No source has passed the check yet; until one does, every record here reads as a proposal requiring validation.",
      foot: `Found something we missed, or tried one of these measures at a kiln? <a href="/join/">Tell us through the join form</a>.` },
    related: [
      ["/act/workplace-heat-law/", "Workplace heat law in Asia", "what rules say about heat at work, country by country"],
      ["/construction-heat/", "Heat on construction sites", "the same approach for building sites"],
      ["/factory-heat/", "Heat inside factories", "the same approach for indoor work"],
      ["/cotton-and-heat/", "Heat from field to factory", "another seasonal, family-based chain of work"],
      ["/intersections/", "Intersections", "same heat, different lives: a note and a game"],
      ["/social-protection/", "Who could help a household through a hot season", "income protection when heat stops work"],
      ["/plan/", "Plan a response", "the planning workbook"]],
    opts: { key: "kh-shortlist", where: "Kiln tasks", start: T.ZONES[0].id },
    css: "kiln.css",
    worksheet: () => {
      const WS = T.WORKSHEET;
      return { title: "Walk the kiln together", desc: "A one-page printable heat check for kiln workers, families, owners and local services: six quick checks, a protection check before any change, and three steps for the next 30 days.", body: `
  <section class="container fhw mhw" aria-labelledby="fhw-h">
    <p class="fhw-back no-print"><a href="/${T.SLUG}/#worksheet">← Back to Heat at brick kilns</a> · <button type="button" class="btn" onclick="window.print()">Print this worksheet</button></p>
    <h1 class="fhw-h" id="fhw-h">${esc(WS.title)}</h1>
    <p class="fhw-line">Kiln and district: ______________________ · Date and time: ____________ · Walked with: ______________________</p>
    <p class="fhw-lede">${esc(WS.lede)}</p>
    <section class="fhw-part"><h2>1. Six quick checks across the kiln</h2>
      <table class="fhw-t fhw-grid"><thead><tr><th scope="col">What to look at together</th><th scope="col">Questions to ask workers and families</th><th scope="col">What we saw or heard</th><th scope="col">What gets in the way (the count, advances, distance, language)</th></tr></thead>
      <tbody>${WS.checks.map(c => `<tr><th scope="row">${esc(c.t)}</th><td class="mhw-q">${esc(c.q)}</td><td></td><td></td></tr>`).join("")}</tbody></table></section>
    <section class="fhw-part"><h2>2. Protection check before any change starts</h2>
      <ul class="fhw-checks">${WS.protect.map(c => `<li><span class="fhw-box" aria-hidden="true"></span>${esc(c)}</li>`).join("")}</ul></section>
    <section class="fhw-part"><h2>3. Three practical steps for the next 30 days</h2>
      <table class="fhw-t fhw-grid"><thead><tr>${WS.steps.map(c => `<th scope="col">${esc(c)}</th>`).join("")}</tr></thead><tbody>${[1, 2, 3].map(n => `<tr><td>${n}.</td>${"<td></td>".repeat(WS.steps.length - 1)}</tr>`).join("")}</tbody></table></section>
    <p class="fhw-note">${esc(WS.note)} Source: ${ORIGIN.HOST}/${T.SLUG}/</p>
  </section>` };
    },
    summary: ({ used, evRows }) => `Heat at brick kilns: ${T.RECORDS.length} measures, ${T.ZONES.length} zones, ${used.size} checked statements from ${evRows.length} sources`,
  });
};

module.exports.md = function md(SITE) { const { OK } = PB.load(BATCH, PUBLIC); return T.md(SITE, OK); };
module.exports.evidenceOf = (r, OK) => PB.evidenceOf(r, OK, "all");
