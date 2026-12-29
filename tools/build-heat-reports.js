// Builds four pages from reports the owner shared on 5 December 2026, with words from tools/heat-reports-text.js:
//   /heat-health-risks/          The Lancet's 2021 review of heat and health risks, read for action
//   /cooling-investment-india/   The World Bank's 2022 report on India's cooling sector, read for action
//   /heat-economic-risk/         insurance, IMF and McKinsey documents on heat as an economic risk, read for action
//   /rising-heat-rising-risk/    ESCAP's Asia-Pacific Disaster Report 2025, read for action (batch 2026-12-escap-heat)
// Every line rests on terms verify-sources.yml found (batch 2026-12-heat-reports); lines without them are left out and
// named. Each page ends with every reference its report prints and that reference's own check; a reference is linked
// only once its source passed. Reuses the World Bank heat pages' stylesheet (tools/build-wb-heat.js), so styles.css and
// its cache version stay as they are. Called by tools/build-pages.js, after build-wb-heat.js.
"use strict";
const fs = require("fs"), path = require("path");
const T = require("./heat-reports-text.js");

module.exports = function build({ page, write, esc, ROOT }) {
  const V = (fs.readFileSync(path.join(ROOT, "index.html"), "utf8").match(/styles\.css\?v=(\d+)/) || [, "1"])[1];
  const HEAD = `<link rel="stylesheet" href="/a-livable-future/wb-heat.css?v=${V}">`;
  const exists = u => { const p = u.split("#")[0].replace(/^\//, ""); return fs.existsSync(path.join(ROOT, p, "index.html")) || fs.existsSync(path.join(ROOT, p)); };
  const link = ([u, t]) => { if (!exists(u)) throw new Error(`heat-reports: link to a page that does not exist: ${u}`); return `<a href="${esc(u)}">${esc(t)}</a>`; };
  const ext = (u, t) => `<a href="${esc(u)}" target="_blank" rel="noopener">${t}<span class="visually-hidden"> (opens in a new tab)</span></a>`;
  const G = require("./source-gate.js");
  if (!G.get("hr-lancet") || !G.get("hr-cooling")) throw new Error("heat-reports: the reports are not staged (run research/2026-12/heat-reports/stage.js)");
  const held = T.heldBack();
  const list = cs => `<ul class="br-ex">${cs.map(c => `<li>${esc(c.text)}</li>`).join("")}</ul>`;
  const section = (id, h, lede, cs) => { const s = T.gate(cs).shown; return s.length ? `<section class="br-s" id="${id}"><h2>${esc(h)}</h2>${lede ? `<p class="br-lede">${esc(lede)}</p>` : ""}${list(s)}</section>` : ""; };

  // the reference list: every reference as the report prints it, with its own check
  function refsSection(which, intro) {
    const R = T.references(which), n = s => R.filter(r => r.status === s).length;
    return `<section class="br-s" id="references"><h2>${which === "wef" ? "Every endnote" : which === "imf" ? "The IMF papers' references" : "Every reference"}, checked one by one</h2>
      <p class="br-lede">${esc(intro)} A reference is linked once its source opened and its title was found there; the rest wait for a link or a further check. ${n("checked")} of ${R.length} are checked so far.</p>
      <p class="sol-note">Opened and checked: ${n("checked")} · Not yet confirmed: ${n("not confirmed")} · No link found: ${n("no link found")}</p>
      <ol class="refs__list">${R.map(r => `<li id="ref-${r.n}" value="${r.n}">${r.status === "checked" ? ext(r.url, esc(r.title)) : `<q class="hr-t">${esc(r.title)}</q>`} <span class="sol-note">${r.year || "n.d."} · ${esc(T.STATUS[r.status])}</span></li>`).join("")}</ol></section>`;
  }

  // ---------- /heat-health-risks/ ----------
  // later studies: each line with its own source beside it, and how it meets the review
  const cited = cs => `<ul class="br-ex">${cs.map(c => `<li>${c.rel ? `<b>${esc(c.rel)}.</b> ` : ""}${esc(c.text)} <span class="sol-note">${ext(c.cite.url, esc(c.cite.by))}</span></li>`).join("")}</ul>`;
  const lt = T.gate(T.LAN_LATER).shown, bl = T.gate(T.LAN_BLIND).shown, ts = T.gate(T.LAN_TEST).shown;
  const later = lt.length ? `<section class="br-s" id="since-2021"><h2>What studies since 2021 add</h2><p class="br-lede">${esc(T.LAN_LATER_LEDE)}</p>${cited(lt)}</section>` : "";
  const blind = bl.length ? `<section class="br-s" id="blind-spots"><h2>The blind spots a 2026 paper names</h2><p class="br-lede">${esc(T.LAN_BLIND_LEDE)}</p>${cited(bl)}
      ${ts.length ? `<div class="cs-note cs-note--limit"><p class="cs-note__label">What measured evidence says so far</p>${cited(ts)}</div>` : ""}
      <p class="sol-note">${[["/plan/investment/warnings/", "Can people act on a warning?"], ["/rest-without-losing-income/", "Rest without losing income"]].map(link).join(" · ")}</p></section>` : "";
  const lan = `
  <article class="container br wbh">
    <header class="br-head"><p class="eyebrow">Read for action · The Lancet, 2021</p>
      <h1 class="pg-h1">${esc(T.LAN.title)}</h1>
      <p class="pg-lede">${esc(T.LAN.lede)}</p>
      <p class="br-meta">The paper: ${ext(T.LAN.doi, `<i>${esc(T.LAN.report)}</i>`)}, ${esc(T.LAN.journal)}. Read here in Common Shade's words, with short quotes.</p>
    </header>
    <nav class="br-s" aria-label="On this page"><ul class="sol-bar">
      <li><a href="#key">Key messages</a></li><li><a href="#body">The body</a></li><li><a href="#who">Who carries more risk</a></li><li><a href="#work">Work</a></li>
      <li><a href="#sport">Sport and indices</a></li><li><a href="#cities">Cities</a></li><li><a href="#future">The future</a></li>${later ? `<li><a href="#since-2021">Since 2021</a></li>` : ""}${blind ? `<li><a href="#blind-spots">Blind spots</a></li>` : ""}<li><a href="#reading">For South and Southeast Asia</a></li><li><a href="#references">References</a></li></ul></nav>
    ${section("key", "Key messages", "", T.LAN_KEY)}
    ${section("body", "How heat harms the body", "", T.LAN_BODY)}
    ${section("who", "Who carries more of the risk", "Risk rises where the body's limits meet circumstances around a person: age, illness, isolation and care.", T.LAN_WHO)}
    ${section("work", "Heat at work", "", T.LAN_WORK)}
    ${section("sport", "Sport, and what heat indices miss", "", T.LAN_SPORT)}
    ${section("cities", "Heat in cities", "", T.LAN_CITY)}
    ${section("future", "What the future holds", "", T.LAN_FUTURE)}
    ${later}${blind}
    <section class="br-s" id="reading"><h2>A reading for South and Southeast Asia</h2>
      <div class="cs-note cs-note--example"><p class="cs-note__label">Common Shade's reading, not the paper's</p>
      <ul>${T.LAN_READING.map(([t, l]) => `<li>${esc(t)} <span class="sol-note">${l.map(link).join(" · ")}</span></li>`).join("")}</ul></div></section>
    <section class="br-s" id="limits"><h2>Limits</h2><ul>${T.LAN_LIMITS.map(t => `<li>${esc(t)}</li>`).join("")}</ul></section>
    ${refsSection("lancet", "The paper cites studies from many countries and fields.")}
  </article>`;
  write(T.LAN.slug, page(T.LAN.slug, T.LAN.title, T.LAN.desc, lan, HEAD));

  // ---------- /cooling-investment-india/ ----------
  const pdf = G.get("hr-cooling");
  const sectors = T.COOL_SECTORS.map(s => { const l = T.gate(s.lines).shown, f = T.gate(s.figs).shown;
    return l.length || f.length ? `<section class="cs-card" id="${s.id}"><h3 class="wbh-h3">${esc(s.name)}</h3>${l.length ? `<ul>${l.map(c => `<li>${esc(c.text)}</li>`).join("")}</ul>` : ""}
      ${f.length ? `<p class="cs-note__label">The report's figures</p><ul>${f.map(c => `<li>${esc(c.text)}</li>`).join("")}</ul>` : ""}</section>` : ""; }).join("");
  const cool = `
  <article class="container br wbh">
    <header class="br-head"><p class="eyebrow">Read for action · World Bank, 2022</p>
      <h1 class="pg-h1">${esc(T.COOL.title)}</h1>
      <p class="pg-lede">${esc(T.COOL.lede)}</p>
      <p class="br-meta">The report: ${ext(pdf.url, `<i>${esc(T.COOL.report)}</i> (PDF)`)}, ${esc(T.COOL.publisher)} · ${ext(T.COOL.okr, "Open Knowledge Repository")}</p>
    </header>
    <nav class="br-s" aria-label="On this page"><ul class="sol-bar">
      <li><a href="#why">Why cooling matters</a></li><li><a href="#coldchain-why">Cold chains</a></li><li><a href="#icap">The national plan</a></li><li><a href="#eight">Eight opportunities</a></li>
      <li><a href="#reading">A reading</a></li><li><a href="#limits">Limits</a></li><li><a href="#references">References</a></li></ul></nav>
    ${section("why", "Why cooling matters, as the report finds", "", T.COOL_WHY)}
    ${section("coldchain-why", "Cold chains: food and vaccines", "", T.COOL_CHAIN)}
    ${section("icap", "The India Cooling Action Plan", "", T.COOL_ICAP)}
    ${T.ok(T.COOL_EIGHT) && sectors ? `<section class="br-s" id="eight"><h2>Eight opportunities in four sectors</h2>
      <p class="br-lede">The report identifies eight clustered opportunities where concessional finance can help most. Each figure is a market estimate in the report's own frame, never added across sectors.</p>
      <div class="hub-grid">${sectors}</div>
      ${T.ok(T.COOL_LAB) ? `<p>${esc(T.COOL_LAB.text)}</p>` : ""}
      ${T.ok(T.COOL_PR) ? `<div class="cs-note cs-note--limit"><p class="cs-note__label">The headline total</p><p>${esc(T.COOL_PR.text)}</p></div>` : ""}</section>` : ""}
    <section class="br-s" id="reading"><h2>A reading for households</h2>
      <div class="cs-note cs-note--example"><p class="cs-note__label">Common Shade's reading, not the report's</p><p>${esc(T.COOL_READING)}</p>
      <p class="sol-note">${T.COOL_LINKS.map(link).join(" · ")}</p></div></section>
    <section class="br-s" id="limits"><h2>Limits</h2><ul>${T.COOL_LIMITS.map(t => `<li>${esc(t)}</li>`).join("")}</ul></section>
    ${refsSection("cooling", "The report draws on government plans, industry studies and research.")}
  </article>`;
  write(T.COOL.slug, page(T.COOL.slug, T.COOL.title, T.COOL.desc, cool, HEAD));


  // ---------- /heat-economic-risk/ ----------
  /* d.now: the document at its current address, linked once it opened */ const docLine = d => { const r = G.get(d.now && G.passed(d.now) ? d.now : d.id); return r ? `<li>${ext(r.url, `<i>${esc(d.name)}</i>`)} <span class="sol-note">${esc(d.by)}</span></li>` : ""; };
  const UH = require("./urban-heat-text.js");
  const econ = `
  <article class="container br wbh">
    <header class="br-head"><p class="eyebrow">Read for action · insurance, development finance and consulting</p>
      <h1 class="pg-h1">${esc(T.ECON.title)}</h1>
      <p class="pg-lede">${esc(T.ECON.lede)}</p>
    </header>
    <section class="br-s" id="documents"><h2>The documents</h2><ul class="br-ex">${Object.values(T.DOCS).map(docLine).join("")}</ul></section>
    <nav class="br-s" aria-label="On this page"><ul class="sol-bar">
      <li><a href="#world">The world</a></li><li><a href="#growth">Growth</a></li><li><a href="#asia">Asia and the Pacific</a></li><li><a href="#india">India</a></li><li><a href="#insurance">Insurance and beside it</a></li>${UH.shown.benefit() ? `<li><a href="#${UH.BLOCKS.benefit.id}">Reading a benefit figure</a></li>` : ""}<li><a href="#limits">Limits</a></li><li><a href="#references">Endnotes</a></li><li><a href="#imf-references">IMF references</a></li></ul></nav>
    ${section("world", "The world, as the insurance report finds", "", T.ECON_WORLD)}
    ${section("growth", "What heat does to growth", "From two IMF working papers, which describe research in progress in their authors' views.", T.ECON_GROWTH)}
    ${section("asia", "Asia and the Pacific", "From the World Economic Forum story written with the Asian Development Bank.", T.ECON_ASIA)}
    ${section("india", "India: lethal heat, lost work and the adaptation gap", "From the McKinsey Global Institute's 2020 case study and its 2026 article on adaptation costs.", T.ECON_INDIA)}
    ${section("insurance", "Insurance, and what sits beside it", "Insurance pays after a loss; the report sets it beside early warning and public-private measures that lower the loss in the first place.", T.ECON_INS)}
    ${T.gate(T.SECURITY).shown.length ? `<section class="br-s" id="security"><h2>How security institutions read it</h2>
      <div class="cs-note cs-note--limit"><p class="cs-note__label">A labelled note: their framing, not Common Shade's</p><ul>${T.gate(T.SECURITY).shown.map(c => `<li>${esc(c.text)}</li>`).join("")}</ul><p>${esc(T.SECURITY_NOTE)}</p>
      <p class="sol-note">${[["hr2-nie-2021", "National Intelligence Estimate (2021, PDF)"], ["hr2-army-2022", "Army University Press (2022, PDF)"]].filter(([id]) => T.gate(T.SECURITY).shown.some(c => c.src.includes(id))).map(([id, l]) => ext(G.get(id).url, esc(l))).join(" · ")}</p></div></section>` : ""}
    ${UH.html.benefit()}
    <section class="br-s" id="go"><h2>Where to go from here</h2><p>${T.ECON_LINKS.map(link).join(" · ")}</p></section>
    <section class="br-s" id="limits"><h2>Limits</h2><div class="cs-note cs-note--limit"><p class="cs-note__label">How to read these figures</p><ul>${T.ECON_LIMITS.map(t => `<li>${esc(t)}</li>`).join("")}</ul></div></section>
    ${refsSection("wef", "The insurance report's endnotes, each with its own check (an endnote repeating an earlier one is listed once).")}
    ${refsSection("imf", "The references the two IMF working papers print with their titles in quotation marks, each with its own check.").replace('id="references"', 'id="imf-references"').replace(/id="ref-/g, 'id="imf-ref-')}
  </article>`;
  write(T.ECON.slug, page(T.ECON.slug, T.ECON.title, T.ECON.desc, econ, HEAD));

  // ---------- /rising-heat-rising-risk/ ----------
  const esr = G.get("esc-report");
  const escap = `
  <article class="container br wbh">
    <header class="br-head"><p class="eyebrow">Read for action · ESCAP, Asia-Pacific Disaster Report 2025</p>
      <h1 class="pg-h1">${esc(T.ESC.title)}</h1>
      <p class="pg-lede">${esc(T.ESC.lede)}</p>
      <p class="br-meta">The report: ${esr ? ext(esr.url, `<i>${esc(T.ESC.report)}</i> (PDF)`) : `<i>${esc(T.ESC.report)}</i>`}, ${esc(T.ESC.by)} · ${ext(T.ESC.page, "publication page")}</p>
    </header>
    <nav class="br-s" aria-label="On this page"><ul class="sol-bar">
      <li><a href="#key">Key findings</a></li><li><a href="#cities">Cities</a></li><li><a href="#work">Work and health</a></li><li><a href="#power">Power</a></li><li><a href="#warnings">Warnings and plans</a></li>
      <li><a href="#framework">The framework and the money</a></li><li><a href="#reading">A reading</a></li><li><a href="#limits">Limits</a></li><li><a href="#references">Bibliography</a></li></ul></nav>
    ${section("key", "Key findings", "", T.ESC_KEY)}
    ${section("cities", "Heat in cities, and who it reaches", "", T.ESC_CITY)}
    ${section("work", "Work and health", "", T.ESC_WORK)}
    ${section("power", "Power: demand up, supply down", "", T.ESC_POWER)}
    ${section("warnings", "Warnings, and plans that work", "", T.ESC_WARN)}
    ${section("framework", "The framework it proposes, and how to pay for it", "The report's proposals, in its frame.", T.ESC_PLAN)}
    ${T.gate(T.ESC_INIT).shown.length ? `<section class="br-s" id="initiatives"><h2>Three initiatives ESCAP proposes</h2>
      <div class="cs-note cs-note--watch"><p class="cs-note__label">Proposals, not programmes under way</p>${list(T.gate(T.ESC_INIT).shown)}</div></section>` : ""}
    <section class="br-s" id="reading"><h2>A reading for the people who act on it</h2>
      <div class="cs-note cs-note--example"><p class="cs-note__label">Common Shade's reading, not the report's</p>
      <ul>${T.ESC_READING.map(([t, l]) => `<li>${esc(t)} <span class="sol-note">${l.map(link).join(" · ")}</span></li>`).join("")}</ul></div></section>
    <section class="br-s" id="limits"><h2>Limits</h2><div class="cs-note cs-note--limit"><p class="cs-note__label">How to read these figures</p><ul>${T.ESC_LIMITS.map(t => `<li>${esc(t)}</li>`).join("")}</ul></div></section>
    ${refsSection("escap", "The report's bibliography as printed: research, United Nations and government documents, and news reports. An entry already checked for another page keeps that check.").replace("Every reference, checked", "Every bibliography entry, checked")}
  </article>`;
  write(T.ESC.slug, page(T.ESC.slug, T.ESC.title, T.ESC.desc, escap, HEAD));

  const c = w => T.references(w).filter(r => r.status === "checked").length;
  console.log(`  ${T.LAN.slug}: ${T.gate(T.ALL_LAN()).shown.length} lines, ${c("lancet")} references checked; ${T.COOL.slug}: ${T.gate(T.ALL_COOL()).shown.length} lines, ${c("cooling")} references checked; ${T.ECON.slug}: ${T.gate(T.ALL_ECON()).shown.length} lines, ${c("wef")} endnotes checked; ${T.ESC.slug}: ${T.gate(T.ALL_ESC()).shown.length} lines, ${c("escap")} bibliography entries checked${held.length ? `; held back until their terms are found: ${held.length}` : ""}`);
  return { held };
};
