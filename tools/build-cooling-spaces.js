// Builds /community-cooling-spaces/ ("Community cooling spaces: a masterclass in cool hours", Act, tier 2) from
// tools/cooling-spaces-text.js: the question underneath, when cool places open against when people need them (a 24-hour
// picture), the night and daytime livelihood problems in checked lines (batch 2026-12-cooling-spaces), seven design
// principles and 21 ideas to test (Common Shade's reading and proposals, labelled), the experiment designer
// (community-cooling-spaces/cool-core.js and cooling-spaces.js, data as window.CCS), risks, public space as a network,
// two pilots to propose, gaps, limits and every source with its check. A line shows only when found() confirms its terms.
// Called by tools/build-pages.js.
"use strict";
const fs = require("fs"), path = require("path");
const T = require("./cooling-spaces-text.js"), G = require("./source-gate.js");

// each source with its check: linked only once it opened and the words its lines rest on were found
function sources() {
  const need = T.termsBySource();
  return [...T.SOURCES.map(s => s.id), ...T.EARLIER].map(id => {
    const s = T.SOURCES.find(x => x.id === id), g = G.get(id) || {};
    const ok = G.found(id, need[id] || []);
    return { id, title: (s && s.title) || g.title || id, publisher: (s && s.publisher) || g.publisher || "", year: (s && s.year) || g.year || "", kind: (s && s.kind) || g.kind || "", url: (s && s.read) || g.read || g.url || (s && s.url), ok };
  });
}

module.exports = function build({ page, write, esc, ROOT }) {
  const V = (fs.readFileSync(path.join(ROOT, "index.html"), "utf8").match(/styles\.css\?v=(\d+)/) || [, "1"])[1];
  const S = T.PAGE.slug;
  const HEAD = `<link rel="stylesheet" href="/a-livable-future/wb-heat.css?v=${V}"><link rel="stylesheet" href="/${S}/cooling-spaces.css?v=${V}"><script src="/${S}/cool-core.js?v=${V}" defer></script><script src="/${S}/cooling-spaces.js?v=${V}" defer></script>`;
  const exists = u => { const p = u.split("#")[0].replace(/^\//, ""); return !p || fs.existsSync(path.join(ROOT, p, "index.html")) || fs.existsSync(path.join(ROOT, p)); };
  const link = ([u, t]) => { if (!exists(u)) throw new Error(`cooling-spaces: link to a page that does not exist: ${u}`); return `<a href="${esc(u)}">${esc(t)}</a>`; };
  const links = l => (l && l.length ? `<p class="sol-note">Go further: ${l.map(link).join(" · ")}</p>` : "");
  const ext = (u, t) => `<a href="${esc(u)}" target="_blank" rel="noopener">${t}<span class="visually-hidden"> (opens in a new tab)</span></a>`;
  const SRC = sources(), held = T.heldBack();
  const src = c => { const s = SRC.find(x => x.id === T.via(c)); return s ? ` <span class="sol-note">${ext(s.url, esc(`${s.publisher}${s.year ? ", " + s.year : ""}`))}</span>` : ""; };
  const li = c => `<li>${esc(c.text)}${src(c)}</li>`;
  const P = id => T.PRINCIPLES.find(p => p.id === id), R = id => T.RISKS.find(r => r.id === id);
  const HOURS = { day: "the hottest hours of the day", night: "hot nights", both: "day and night" };
  const WHO = Object.fromEntries(T.WHO.map(w => [w.id, w.label]));

  // lesson 2: the 24-hour picture, one row per city whose line passed; the bars are drawn, the words carry the meaning
  const rows = T.HOURS.filter(h => T.ok(h.line));
  const pct = x => `${(x / 24 * 100).toFixed(2)}%`;
  const clock = rows.length ? `<figure class="ccs-clock" aria-labelledby="ccs-clock-cap">
      <figcaption id="ccs-clock-cap" class="cs-note__label">When cool places open, across 24 hours</figcaption>
      <ul class="ccs-rows">${rows.map(h => `<li class="ccs-row"><p class="ccs-row__name"><b>${esc(h.label)}</b> <span class="sol-note">${h.segs.map(s => esc(s[3])).join(", ")}; ${esc(h.note)}</span></p>
        <div class="ccs-track" aria-hidden="true"><span class="ccs-night" style="left:0;width:${pct(6)}"></span><span class="ccs-night" style="left:${pct(21)};width:${pct(3)}"></span>${h.segs.map(s => `<span class="ccs-seg ccs-seg--${s[2]}" style="left:${pct(s[0])};width:${pct(s[1] - s[0])}"></span>`).join("")}</div></li>`).join("")}</ul>
      <div class="ccs-axis" aria-hidden="true">${[0, 6, 12, 18, 24].map(x => `<span style="left:${pct(x)}">${String(x).padStart(2, "0")}:00</span>`).join("")}</div>
      <p class="sol-note ccs-key"><span class="ccs-key__sw ccs-seg--open" aria-hidden="true"></span> Open · <span class="ccs-key__sw ccs-seg--alert" aria-hidden="true"></span> Longer hours in a heat warning · <span class="ccs-key__sw ccs-night" aria-hidden="true"></span> Night, from 21:00 to 6:00</p>
    </figure>` : "";

  const evidence = e => { const sh = T.gate(e.list).shown; return `<section class="br-s" id="${e.id}"><h2>${esc(e.h)}</h2><p class="br-lede">${esc(e.lede)}</p>${e.id === "open" ? clock : ""}${sh.length ? `<ul class="br-ex">${sh.map(li).join("")}</ul>` : `<p class="sol-note">The sources for this lesson are still being checked.</p>`}</section>`; };
  const lesson = (n, id) => `<p class="eyebrow">Lesson ${n}</p>`;

  const principles = `<section class="br-s" id="principles">${lesson(5)}<h2>${T.WORD(T.PRINCIPLES.length).replace(/^./, c => c.toUpperCase())} design principles</h2>
    <p class="br-lede">Each principle comes from what goes wrong above. Use them as questions to ask of any plan, including your own.</p>
    <div class="cs-note cs-note--example"><p class="cs-note__label">Common Shade's reading</p><p>These principles draw on the evidence on this page and across the site. They are a way to think, not a standard.</p></div>
    <ol class="ccs-grid">${T.PRINCIPLES.map(p => `<li class="cs-card ccs-card" id="p-${p.id}"><h3 class="ccs-h3">${esc(p.h)}</h3><p>${esc(p.text)}</p><p class="ccs-ask"><b>Ask:</b> ${esc(p.ask)}</p>${links(p.links)}</li>`).join("")}</ol></section>`;

  const idea = x => `<li class="cs-card ccs-idea" id="idea-${x.n}"><h4 class="ccs-h3"><span class="ccs-n">${x.n}</span> ${esc(x.h)}</h4><p>${esc(x.text)}</p>
      <dl class="ccs-dl"><div><dt>Principles</dt><dd>${x.serves.map(id => `<a href="#p-${id}">${esc(P(id).h)}</a>`).join(" · ")}</dd></div>
      <div><dt>Hours</dt><dd>${esc(HOURS[x.hours])}</dd></div>
      <div><dt>Sketched for</dt><dd>${x.who.map(w => esc(WHO[w])).join(" · ")}</dd></div>
      ${x.watch.length ? `<div><dt>Watch</dt><dd>${x.watch.map(id => `<a href="#r-${id}">${esc(R(id).h)}</a>`).join(" · ")}</dd></div>` : ""}
      ${x.climate ? `<div><dt>Climate</dt><dd>${esc(x.climate.humid)} ${esc(x.climate.dry)}</dd></div>` : ""}
      <div><dt>Measure</dt><dd>${esc(x.measure)}</dd></div></dl>${links(x.links)}</li>`;
  const ideas = `<section class="br-s" id="ideas">${lesson(6)}<h2>${T.IDEAS.length} ideas to test</h2>
    <p class="br-lede">Ideas in ${T.WORD(T.FAMILIES.length)} families, from turning what already exists into cooling to bolder changes in how a city keeps time. Choose a few, test them small, and measure what happens.</p>
    <div class="cs-note cs-note--limit"><p class="cs-note__label">Proposals, not proven measures</p><p>These are Common Shade's ideas to test. Where a figure appears, it comes from a record in the Solutions library, in its own frame.</p></div>
    ${T.FAMILIES.map(f => `<h3 class="ccs-fam">${esc(f.h)}</h3><ul class="ccs-grid">${T.IDEAS.filter(x => x.fam === f.id).map(idea).join("")}</ul>`).join("")}</section>`;

  const W = T.TOOL, D = JSON.stringify(T.toolData()).replace(/</g, "\\u003c");
  const opt = (name, type, v, l) => `<label class="ccs-opt"><input type="${type}" name="${name}" value="${esc(String(v))}"> <span>${esc(l)}</span></label>`;
  const tool = `<section class="br-s" id="experiment">${lesson(7)}<h2>${esc(W.h)}</h2><p class="br-lede">${esc(W.lede)}</p>
    <p class="sol-note" data-ccs-nojs>${esc(W.noscript)}</p>
    <div class="ccs-tool" data-ccs hidden><form class="cs-card ccs-form" action="#experiment">
      <fieldset><legend>Who are you designing for?</legend><div class="ccs-opts">${T.WHO.map(w => opt("who", "checkbox", w.id, w.label)).join("")}</div></fieldset>
      <fieldset><legend>When do they need cool hours?</legend><div class="ccs-opts">${T.WHEN.map(w => opt("when", "radio", w.id, w.label)).join("")}</div></fieldset>
      <fieldset><legend>What is your climate in the hot season?</legend><div class="ccs-opts">${T.CLIMATE.map(w => opt("climate", "radio", w.id, w.label)).join("")}</div></fieldset>
      <fieldset><legend>Which ideas will you test? Up to ${W.max}.</legend><p class="sol-note" data-ccs-count aria-live="polite"></p>
        ${T.FAMILIES.map(f => `<p class="ccs-optfam">${esc(f.h)}</p><div class="ccs-opts">${T.IDEAS.filter(x => x.fam === f.id).map(x => opt("ideas", "checkbox", x.n, `${x.n}. ${x.h}`)).join("")}</div>`).join("")}</fieldset>
      <p><button type="reset" class="btn btn--ghost">Start again</button></p>
      <p class="sol-note">${esc(W.note)}</p></form>
      <div class="ccs-out" data-ccs-out aria-live="polite"></div></div>
    <script>window.CCS=${D};</script></section>`;

  const risks = `<section class="br-s" id="risks"><h2>Risks to design against</h2><ul class="ccs-grid">${T.RISKS.map(r => `<li class="cs-card ccs-card" id="r-${r.id}"><h3 class="ccs-h3">${esc(r.h)}</h3><p>${esc(r.text)}</p>${links(r.links)}</li>`).join("")}</ul></section>`;

  const pilots = `<section class="br-s" id="pilots"><h2>Two pilots to propose</h2>
    <div class="cs-note cs-note--limit"><p class="cs-note__label">Proposals</p><p>${esc(T.PILOT_NOTE)}</p></div>
    <div class="ccs-grid">${T.PILOTS.map(p => `<div class="cs-card ccs-card" id="pilot-${p.id}"><h3 class="ccs-h3">${esc(p.h)}</h3><p class="sol-note">${esc(p.where)}</p><ol>${p.steps.map(s => `<li>${esc(s)}</li>`).join("")}</ol><p><b>Measure:</b> ${esc(p.measure)}</p><p class="sol-note">Ideas it draws on: ${p.ideas.map(n => `<a href="#idea-${n}">${n}. ${esc(T.IDEAS.find(x => x.n === n).h)}</a>`).join(" · ")}</p><p class="sol-note"><a href="/${S}/?ideas=${p.ideas.join(",")}&amp;when=${p.id === "night" ? "night" : "day"}#experiment">Open it in the experiment designer</a></p></div>`).join("")}</div></section>`;

  const relief = T.gate(T.RELIEF).shown;
  const question = `<section class="br-s" id="question">${lesson(1)}<h2>The question underneath</h2>
    <p class="br-lede">${esc(T.QUESTION.obvious)} ${esc(T.QUESTION.real)}</p>
    <ul class="br-ex">${relief.map(li).join("")}${T.QUESTION.why.map(([t, l]) => `<li>${esc(t)} <span class="sol-note">${l.map(link).join(" · ")}</span></li>`).join("")}</ul>
    <div class="cs-note cs-note--example"><p class="cs-note__label">The design target</p><p>${esc(T.QUESTION.target)}</p></div></section>`;

  const ev = id => T.EVIDENCE.find(e => e.id === id);
  const evSec = (n, id) => evidence(ev(id)).replace('<section class="br-s" id="' + id + '">', `<section class="br-s" id="${id}">${lesson(n)}`);
  const pass = SRC.filter(s => s.ok).length;
  const html = `
  <article class="container br wbh ccs">
    <header class="br-head"><p class="eyebrow">Act · A masterclass in cool hours</p>
      <h1 class="pg-h1">${esc(T.PAGE.title)}</h1>
      <p class="pg-lede">${esc(T.PAGE.lede)}</p>
    </header>
    <nav class="br-s" aria-label="On this page"><ul class="sol-bar">
      <li><a href="#question">The question</a></li><li><a href="#open">Opening hours</a></li><li><a href="#night">Nights</a></li><li><a href="#day">Livelihoods</a></li><li><a href="#principles">Principles</a></li><li><a href="#ideas">Ideas</a></li><li><a href="#experiment">Design an experiment</a></li><li><a href="#risks">Risks</a></li><li><a href="#pilots">Pilots</a></li><li><a href="#sources">Sources</a></li></ul></nav>
    ${question}
    ${evSec(2, "open")}
    ${evSec(3, "night")}
    ${evSec(4, "day")}
    ${principles}
    ${ideas}
    ${tool}
    ${risks}
    ${evidence(ev("public"))}
    ${pilots}
    <section class="br-s" id="gaps"><h2>What is not known yet</h2><ul>${T.GAPS.map(t => `<li>${esc(t)}</li>`).join("")}</ul></section>
    <section class="br-s" id="limits"><h2>Limits</h2><ul>${T.LIMITS.map(t => `<li>${esc(t)}</li>`).join("")}</ul>
      <p class="sol-note">Read beside this: ${T.LINKS.map(link).join(" · ")}</p></section>
    <section class="br-s" id="sources"><h2>Sources, checked one by one</h2>
      <p class="br-lede">A source is linked once it opened and the words its lines rest on were found there. ${pass} of ${SRC.length} are checked so far.</p>
      <ol class="refs__list">${SRC.map(s => `<li>${s.ok ? ext(s.url, esc(s.title)) : `<q class="hr-t">${esc(s.title)}</q>`} <span class="sol-note">${esc(s.publisher)}${s.year ? ` · ${s.year}` : ""}${s.kind ? ` · ${esc(s.kind)}` : ""} · ${s.ok ? "Opened and checked" : "Not yet confirmed"}</span></li>`).join("")}</ol></section>
  </article>`;
  write(S, page(S, T.PAGE.title, T.PAGE.desc, html, HEAD));
  console.log(`  ${S}: ${T.gate(T.ALL()).shown.length} of ${T.ALL().length} lines, ${pass} of ${SRC.length} sources checked${held.length ? `; held back until their terms are found: ${held.length}` : ""}`);
  return { held, sources: SRC };
};
module.exports.sources = sources;
