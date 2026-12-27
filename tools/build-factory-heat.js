// Heat inside factories (/factory-heat/) and its worksheet (/factory-heat/worksheet/), built by the shared setting
// playbook (tools/setting-playbook.js) from tools/factory-heat-text.js (shared with llms-full.txt) and the checked batch
// research/2026-11/factory-heat. This file holds only what the factory guide has and the others do not: the
// work-and-duration column, the contact-heat note and terms, health kinds and women's work, other factories and the
// upstream cotton link, measurement and the law, and its zone worksheet. Called by tools/build-pages.js; md() by
// tools/build-static.js.
"use strict";
const ORIGIN = require("./site-origin.js");
const path = require("path");
const PB = require("./setting-playbook.js");
const T = require("./factory-heat-text.js");
const BATCH = path.join(__dirname, "..", "research", "2026-11", "factory-heat");
// readers see a public page; the checker read the record behind it (Europe PMC for PubMed)
const PUBLIC = { trial: "https://pmc.ncbi.nlm.nih.gov/articles/PMC7618560/" };

module.exports = function factoryHeat(ctx) {
  const { esc } = ctx;
  PB.build(ctx, {
    T, batch: BATCH, PUBLIC, ev: "each", name: "factory heat",
    sections: ["opening", "plan", "understand", "health", "library", "extra", "assess", "evidence"],
    plan: { n: "01", kicker: "Explore a factory", h: "Walk through a garment factory",
      p: "Choose a zone on the floor plan to see where heat comes from there, how hard the work is, who works there, what to ask and what to measure.",
      tag: "Illustrative floor plan, not a thermal survey", planClass: "fh-plan", zonePrefix: "fh-zone--",
      aria: "Floor plan of an illustrative garment factory: choose a zone",
      note: "The upper floor sits under the roof above sewing and pressing; utility rooms hold boilers and generators; water, toilets and rest spaces serve everyone. The same zones are listed below in full.",
      who: z => `<h4>Work and duration</h4><p>${esc(z.intensity)}</p><h4>Who works here</h4><p>${esc(z.who)}</p>`, askH: "Ask the workers" },
    understand: { n: "02", kicker: "Understand the heat", h: "Seven things set a worker's heat load",
      extra: () => { const U = T.UNDERSTAND; return `
    <div class="cs-note cs-note--watch fh-contact"><p class="cs-note__label">A different hazard</p><h3>${esc(U.contact.t)}</h3><p>${esc(U.contact.d)}</p></div>
    <h3 class="fh-h3">Four words that are easily confused</h3>
    <dl class="fh-terms">${U.terms.map(t => `<div><dt>${esc(t.t)}</dt><dd>${esc(t.d)}</dd></div>`).join("")}</dl>
    <div class="fh-whys">${U.why.map(w => `<div class="cs-card"><h3>${esc(w.t)}</h3><p>${esc(w.d)}</p></div>`).join("")}</div>`; },
      claims: () => { const U = T.UNDERSTAND; return [...U.introClaims, ...U.termsClaims, ...U.factors.flatMap(f => f.claims || []), ...U.why.flatMap(w => w.claims || [])]; } },
    health: ({ kicker, shown, srcFold }) => { const H = T.HEALTH, W = H.women; return `
  <section class="container fh-sec" id="health" aria-labelledby="fh-health-h">
    ${kicker("03", "Health and equity")}
    <h2 class="hub-h" id="fh-health-h">What heat does to workers, and why it is unequal</h2>
    <p>${esc(H.intro)}</p>
    <div class="fh-kinds">${H.kinds.filter(shown).map(k => `<div class="cs-card"><p class="cs-note__label">${esc(k.t)}</p><p>${esc(k.d)}</p></div>`).join("")}</div>
    <ul class="fh-paths">${H.pathways.filter(shown).map(p => `<li><b>${esc(p.t)}.</b> ${esc(p.d)}</li>`).join("")}</ul>
    <h3 class="fh-h3" id="women">${esc(W.h)}</h3>
    <p>${esc(W.intro)}</p>
    ${shown({ claims: W.gapClaims }) ? `<div class="cs-note cs-note--example"><p class="cs-note__label">From a laboratory study</p><p>${esc(W.gap)}</p></div>` : ""}
    <ul class="fh-women">${W.items.filter(shown).map(i => `<li id="women-${esc(i.id)}"><h4>${esc(i.t)}</h4><p>${esc(i.d)}</p></li>`).join("")}</ul>
    <p>${esc(W.within)}</p>
    <div class="cs-note fh-agency"><p class="cs-note__label">Accommodation, not exclusion</p><p>${esc(W.agency)}</p></div>
    ${srcFold([...H.kinds.flatMap(k => k.claims || []), ...H.pathways.flatMap(p => p.claims || []), ...W.gapClaims, ...W.items.flatMap(i => i.claims || [])])}
  </section>`; },
    rec: { where: "Factory types and tasks", upfrontNone: "No equipment to buy. Time, pay and management costs: local costing needed.", voice: "Workers' part" },
    finder: { look: "Families to look at", next: "Investigate next", byFamily: true },
    libIntro: () => `${T.RECORDS.length} measures in twelve families, each with what it addresses, how it works, when it fits, what it needs, who runs it, and the type of evidence behind it. Where this page has no checked source, the record says so and is marked a proposal requiring validation.`,
    libGap: true,
    famNote: f => f.id === "L" ? " These are institutional measures: their effects are rarely evaluated, and the records say so." : "",
    extraSection: ({ kicker }) => `
  <section class="container fh-sec" id="other-factories" aria-labelledby="fh-oth-h">
    ${kicker("05", "Other factories")}
    <h2 class="hub-h" id="fh-oth-h">Beyond garment assembly</h2>
    <p>${esc(T.OTHERS.intro)}</p>
    <ul class="fh-others">${T.OTHERS.rows.map(r => `<li><h3>${esc(r.t)}</h3><p>${esc(r.d)}</p></li>`).join("")}</ul>
    <aside class="cs-card fh-upstream" id="upstream" aria-labelledby="fh-up-h"><h3 id="fh-up-h">${esc(T.UPSTREAM.h)}</h3><p>${esc(T.UPSTREAM.p)}</p><p><a class="btn" href="${esc(T.UPSTREAM.href)}">${esc(T.UPSTREAM.go)}</a> <a class="fh-uplink" href="/cotton-and-heat/#stage-gin">Ginning and baling</a></p></aside>
  </section>`,
    examples: { n: "06", kicker: "Plan an assessment", org: "Organisational arrangements",
      intro: "Each follows the same path: what was observed, what is still unknown, candidate measures, the arrangements that make them usable, and how to check they worked.",
      after: ({ shown, srcFold }) => { const M = T.MEASURE; return `
    ${srcFold(T.EXAMPLES.flatMap(e => e.claims), "Sources behind these examples")}

    <h2 class="hub-h fh-h2b" id="measure">Measure effectiveness responsibly</h2>
    <p>${esc(M.intro)}</p>
    <dl class="fh-terms">${M.metrics.map(m => `<div><dt>${esc(m.t)}</dt><dd>${esc(m.d)}</dd></div>`).join("")}</dl>
    <h3 class="fh-h3">Good practice</h3>
    <ul class="fh-list">${M.practice.map(p => `<li>${esc(p)}</li>`).join("")}</ul>
    <h3 class="fh-h3">Four things that can be true, separately</h3>
    <ol class="fh-levels">${M.levels.map(l => `<li><b>${esc(l.t)}</b><p>${esc(l.d)}</p></li>`).join("")}</ol>
    <h3 class="fh-h3" id="law">Thresholds and the law</h3>
    <p>${esc(M.law)}</p>
    <div class="fh-tablewrap" role="region" aria-label="Examples of rules by jurisdiction" tabindex="0"><table class="fh-table"><caption>Examples of what rules say, by jurisdiction (not a complete list, and not legal advice)</caption>
      <thead><tr><th scope="col">Jurisdiction</th><th scope="col">What applies there</th></tr></thead>
      <tbody>${M.jurisdictions.filter(shown).map(j => `<tr><th scope="row">${esc(j.where)}</th><td data-label="What applies there">${esc(j.what)}</td></tr>`).join("")}</tbody></table></div>
    ${srcFold([...M.metricsClaims, ...M.jurisdictions.flatMap(j => j.claims)])}
`; } },
    worksheetPanel: () => `<div class="fh-ws cs-panel" id="worksheet">
      <h3 class="fh-h3">The worksheet: walk the floor together</h3>
      <p>${esc(T.WORKSHEET.lede)}</p>
      <p><a class="btn" href="/${T.WORKSHEET.slug}/">Open the worksheet to print</a></p>
    </div>`,
    gaps: { restWord: "claims",
      before: ({ shown }) => shown({ claims: T.GAPS_CONTEXT.claims }) ? `<p>${esc(T.GAPS_CONTEXT.text)}</p>` : "",
      after: ({ srcFold }) => srcFold(T.GAPS_CONTEXT.claims, "Sources for the reviews"),
      foot: `This library will keep growing as new interventions and evidence are checked. Found something we missed, or used one of these measures? <a href="/join/">Tell us through the join form</a>.` },
    related: [
      ["/cotton-and-heat/", "Heat from field to factory", "cotton farming, picking, transport and ginning"],
      ["/practical-actions/#work", "Practical actions at work", "water, breaks, warnings and income in heat"],
      ["/who-is-at-risk/", "Who is at risk", "workers, women, pregnancy and older people"],
      ["/heat-tools/?decision=protect_workers", "Heat Tool Finder: plan worker protection", "apps and guidance, each with its limits"],
      ["/social-protection/", "Who could help a household through a hot season", "income protection when heat stops work"],
      ["/plan/", "Plan a response", "the planning workbook"]],
    worksheet: () => {
      const WS = T.WORKSHEET;
      const zoneRows = T.ZONES.map(z => `<tr><th scope="row">${esc(z.short)}</th>${"<td></td>".repeat(4)}</tr>`).join("") + `<tr><th scope="row">Other: ______</th>${"<td></td>".repeat(4)}</tr>`;
      return { title: WS.title, desc: "A printable worksheet for worker representatives and managers to walk a factory floor together, record heat sources and worker reports, check whether people can use protection, and agree actions and checks.", body: `
  <section class="container fhw" aria-labelledby="fhw-h">
    <p class="fhw-back no-print"><a href="/${T.SLUG}/#worksheet">← Back to Heat inside factories</a> · <button type="button" class="btn" onclick="window.print()">Print this worksheet</button></p>
    <h1 class="fhw-h" id="fhw-h">${esc(WS.title)}</h1>
    <p class="fhw-lede">${esc(WS.lede)}</p>
    ${WS.parts.map(p => `<section class="fhw-part"><h2>${esc(p.h)}</h2>
      ${p.rows ? `<table class="fhw-t"><tbody>${p.rows.map(r => `<tr><th scope="row">${esc(r)}</th><td></td></tr>`).join("")}</tbody></table>` : ""}
      ${p.zone ? `<table class="fhw-t fhw-grid"><thead><tr>${p.cols.map(c => `<th scope="col">${esc(c)}</th>`).join("")}</tr></thead><tbody>${zoneRows}</tbody></table>` : ""}
      ${p.checks ? `<ul class="fhw-checks">${p.checks.map(c => `<li><span class="fhw-box" aria-hidden="true"></span>${esc(c)}</li>`).join("")}</ul>` : ""}
      ${p.cols && !p.zone ? `<table class="fhw-t fhw-grid"><thead><tr>${p.cols.map(c => `<th scope="col">${esc(c)}</th>`).join("")}</tr></thead><tbody>${"<tr>" + "<td></td>".repeat(p.cols.length) + "</tr>"}${("<tr>" + "<td></td>".repeat(p.cols.length) + "</tr>").repeat(3)}</tbody></table>` : ""}
      ${p.next ? `<p class="fhw-line">Next check on (date): ____________ · Agreed by (worker side): ____________ · (management): ____________</p>` : ""}
    </section>`).join("")}
    <p class="fhw-note">${esc(WS.note)} Source: ${ORIGIN.HOST}/${T.SLUG}/</p>
  </section>` };
    },
  });
};

module.exports.md = function md(SITE) { const { OK } = PB.load(BATCH, PUBLIC); return T.md(SITE, OK); };
module.exports.evidenceOf = (r, OK) => PB.evidenceOf(r, OK, "each");
