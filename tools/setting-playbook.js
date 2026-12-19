// The setting playbook: one builder for the guides that follow heat through a workplace by zone (Heat inside factories,
// Heat in markets and street vending, and the guides after them). Each guide keeps its own words module
// (tools/<guide>-text.js, shared with llms-full.txt) and its own checked batch (research/<month>/<guide>/claims.json
// and confirmed.json); its builder passes a config that names the sections, labels and the parts only it has.
// A passage or evidence line names the claims it rests on; only claims in confirmed.json (the GitHub source check found
// every term) reach the page; a record left with no checked evidence shows as a proposal requiring validation, with its
// gap stated. The page reads in full without JavaScript; factory-heat/factory.js adds the plan selection, the finder,
// comparison and the printable shortlist (FH_OPTS names a guide's shortlist key and its "where" label).
// Cotton (/cotton-and-heat/) follows a value chain by stage, not a workplace by zone, and keeps its own builder.
"use strict";
const fs = require("fs"), path = require("path");
const GATE = require("./source-gate.js");

// claims.json and confirmed.json of one batch; PUBLIC swaps a checked record's url for the public page readers see
function load(batch, PUBLIC = {}) {
  const C = JSON.parse(fs.readFileSync(path.join(batch, "claims.json"), "utf8"));
  const cf = path.join(batch, "confirmed.json");
  const conf = fs.existsSync(cf) ? JSON.parse(fs.readFileSync(cf, "utf8")) : [];
  const OK = new Set(conf.map(c => c.id));
  const SRC = Object.fromEntries(C.sources.map(s => [s.key, Object.assign({}, s, { url: PUBLIC[s.key] || s.url })]));
  const CL = Object.fromEntries(C.claims.map(c => [c.id, c]));
  return { C, OK, SRC, CL };
}

// the evidence a record keeps after the check. "each": every passed claim stays, and a record that had claims but lost
// them all says so. "all": an entry keeps its claims only when all passed, else falls back to its alternative wording.
function evidenceOf(r, OK, mode = "all") {
  if (mode === "each") {
    const ev = r.ev.map(e => Object.assign({}, e, { claims: e.claims.filter(id => OK.has(id)) })).filter(e => e.claims.length);
    const had = r.ev.some(e => e.claims.length);
    return ev.length ? ev : [{ type: "proposal", claims: [], note: r.gap || (had ? "Occupational guidance describes this measure, but its source has not yet passed Common Shade's automated check, so this page does not cite it." : "No checked source on this page yet.") }];
  }
  const all = ids => ids.length && ids.every(id => OK.has(id));
  const ev = r.ev.map(e => Object.assign({}, e, { claims: all(e.claims) ? e.claims : (e.alt || []).filter(id => OK.has(id)) })).filter(e => e.claims.length);
  return ev.length ? ev : [{ type: "proposal", claims: [], note: r.gap }];
}

const USE = [["access", "Who controls access"], ["cost", "What using it costs in money, time or earnings"], ["work", "Who does the additional work"], ["paid", "Is that work paid and supported"], ["excluded", "Who might be left out"], ["info", "What personal information it needs"], ["shape", "Can the people it serves shape it"], ["accountable", "Who is accountable if it fails"], ["check", "What to check locally"]];

// cfg: { T, batch, PUBLIC, ev: "each"|"all", name (for the build log), sections: [...], plan, understand, health,
//   rec, finder, libIntro, famNote, libGap, examples, worksheetPanel, gaps, related, opts, css, script, worksheet, summary }
function build({ page, write, esc, hero, V }, cfg) {
  const T = cfg.T;
  const { OK, SRC, CL } = load(cfg.batch, cfg.PUBLIC);
  const left = new Set();
  const all = ids => { const miss = (ids || []).filter(id => !OK.has(id)); miss.forEach(m => left.add(m)); return !miss.length; };
  const shown = x => !x.claims || all(x.claims);
  const ext = (url, text) => `<a href="${esc(url)}" target="_blank" rel="noopener">${esc(text)}<span class="visually-hidden"> (opens in a new tab)</span></a>`;
  const srcKeys = ids => [...new Set((ids || []).filter(id => OK.has(id)).flatMap(id => CL[id].rests_on.map(([k]) => k)))];
  const srcLinks = ids => srcKeys(ids).map(k => ext(SRC[k].url, `${SRC[k].publisher}, ${SRC[k].year}`)).join("; ");
  const srcFold = (ids, what = "Sources for this section") => { const ks = srcKeys(ids); return ks.length ? `<details class="fh-src"><summary>${esc(what)} (${ks.length})</summary><ul>${ks.map(k => `<li>${ext(SRC[k].url, `${SRC[k].publisher}: ${SRC[k].title} (${SRC[k].year})`)} <span class="fh-src__k">${esc(SRC[k].kind)} · ${esc(SRC[k].where)}</span></li>`).join("")}</ul></details>` : ""; };
  const tag = (label, kind) => `<span class="fh-tag fh-tag--${kind}">${esc(label)}</span>`;
  const REC = Object.fromEntries(T.RECORDS.map(r => [r.id, r]));
  const recLink = id => `<a href="#rec-${esc(id)}">${esc(REC[id].t)}</a>`;
  const famOf = id => T.FAMILIES.find(f => f.id === id);
  const kicker = (n, label) => `<p class="fh-kicker" aria-hidden="true"><span>${n}</span>${esc(label)}</p>`;
  const evOf = r => evidenceOf(r, OK, cfg.ev);
  const X = { T, OK, SRC, CL, esc, all, shown, ext, srcKeys, srcLinks, srcFold, tag, recLink, famOf, kicker, evOf };

  const opening = `
  <section class="container fh-sec fh-open" aria-labelledby="fh-q">
    <h2 class="fh-q" id="fh-q">${esc(T.OPEN.q)}</h2>
    <p class="fh-lede">${esc(T.OPEN.a)}</p>
    <div class="fh-walk">${tag(T.OPEN.label, "illus")}
      <ol class="fh-stops">${T.OPEN.stops.map((s, i) => `<li><span class="fh-stops__n" aria-hidden="true">${i + 1}</span><div><h3>${esc(s.place)}</h3><p>${esc(s.text)}</p></div></li>`).join("")}</ol>
      <p class="fh-close">${esc(T.OPEN.close)}</p>
    </div>
    <nav class="fh-entries" aria-label="Ways into this page"><ul>${T.ENTRIES.map(e => `<li><a href="${esc(e.href)}"><b>${esc(e.t)}</b><span>${esc(e.d)}</span><i aria-hidden="true">→</i></a></li>`).join("")}</ul></nav>
  </section>`;

  const P = cfg.plan;
  const plan = `
  <section class="container fh-sec" id="explore" aria-labelledby="fh-explore-h">
    ${kicker(P.n, P.kicker)}
    <h2 class="hub-h" id="fh-explore-h">${esc(P.h)}</h2>
    <p>${P.p} ${tag(P.tag, "illus")}</p>${P.timebar ? "\n    " + P.timebar : ""}
    <div class="fh-planwrap">
      <div class="${P.planClass}" role="group" aria-label="${esc(P.aria)}">
        ${T.ZONES.map(z => `<a class="fh-zone ${P.zonePrefix}${esc(z.area)}" href="#zone-${esc(z.id)}" data-zone="${esc(z.id)}" aria-controls="zone-${esc(z.id)}"><b>${esc(z.short)}</b><span class="fh-zone__src">${esc(z.sources[0])}</span></a>`).join("")}
      </div>
      <p class="fh-plan__note">${esc(P.note)}</p>
    </div>
    <div class="fh-zones">${T.ZONES.map(z => `
      <article class="fh-zonecard" id="zone-${esc(z.id)}" tabindex="-1" aria-labelledby="zone-${esc(z.id)}-h">
        <h3 id="zone-${esc(z.id)}-h">${esc(z.t)}</h3>${P.when ? P.when(z, X) : ""}
        <div class="fh-zonegrid">
          <div><h4>Heat sources</h4><ul>${z.sources.map(s => `<li>${esc(s)}</li>`).join("")}</ul></div>
          <div>${P.who(z, X)}</div>
          <div><h4>${esc(P.askH)}</h4><ul>${z.ask.map(s => `<li>${esc(s)}</li>`).join("")}</ul></div>
          <div><h4>Measurements that help</h4><ul>${z.measure.map(s => `<li>${esc(s)}</li>`).join("")}</ul></div>
        </div>
        <p class="fh-fixes"><b>Measures to consider:</b> ${z.fixes.map(recLink).join(" · ")}</p>
        <p class="fh-dep"><b>Depends on:</b> ${esc(z.depends)}</p>
      </article>`).join("")}
    </div>
  </section>`;

  const U = cfg.understand, UT = T.UNDERSTAND;
  const factorText = f => (U.fallback && !(!f.claims || all(f.claims))) ? f.d.split(". ")[0] + "." : f.d;
  const understand = `
  <section class="container fh-sec" id="understand" aria-labelledby="fh-und-h">
    ${kicker(U.n, U.kicker)}
    <h2 class="hub-h" id="fh-und-h">${esc(U.h)}</h2>
    <p>${esc(UT.intro)}</p>
    <ul class="fh-factors">${UT.factors.map(f => `<li id="heat-${esc(f.id)}"><h3>${esc(f.t)}</h3><p>${esc(factorText(f))}</p><p class="fh-ask"><b>Ask:</b> ${esc(f.ask)}</p></li>`).join("")}</ul>${U.extra ? U.extra(X) : ""}
    <p class="fh-small">${esc(UT.numbers)}</p>
    ${srcFold(U.claims(X))}
  </section>`;

  const health = cfg.health(X);

  const RC = cfg.rec;
  const evTags = r => evOf(r).map(e => tag(T.EV[e.type], e.type)).join(" ");
  const LOOPS = RC.cycles ? Object.fromEntries(JSON.parse(fs.readFileSync(path.join(__dirname, "..", "data", "core", "LOOPS.json"), "utf8")).map(l => [l.id, l.name])) : {};
  const recCard = r => { const ev = evOf(r); const prop = ev[0].type === "proposal";
    return `<article class="fh-rec${prop ? " fh-rec--prop" : ""}" id="rec-${esc(r.id)}" data-fam="${esc(r.fam)}" data-rec="${esc(r.id)}">
      <h4 data-f="t">${esc(r.t)}</h4>
      <p class="fh-rec__ev">${evTags(r)}</p>
      <p data-f="addresses"><b>Addresses:</b> ${esc(r.addresses)}</p>
      <details><summary>How it works, when it fits, and its evidence</summary>
        <dl class="fh-recdl">
          <div><dt>How it works</dt><dd data-f="how">${esc(r.how)}</dd></div>
          <div><dt>${esc(RC.where)}</dt><dd data-f="where">${esc(r.where)}</dd></div>
          <div><dt>Works if</dt><dd data-f="works">${r.works.map(esc).join("; ")}</dd></div>
          <div><dt>Take care</dt><dd data-f="caution">${r.caution.length ? r.caution.map(esc).join("; ") : "Not assessed yet."}</dd></div>
          <div><dt>Upfront</dt><dd data-f="upfront">${/^none\.?$/i.test(r.upfront) ? esc(RC.upfrontNone) : esc(r.upfront)}</dd></div>
          <div><dt>Running</dt><dd data-f="recurrent">${/^none\.?$/i.test(r.recurrent) ? "Not assessed: local costing needed." : esc(r.recurrent)}</dd></div>
          <div><dt>Who installs, runs and maintains it</dt><dd data-f="owners">${esc(r.owners)}</dd></div>
          ${r.voice ? `<div><dt>${esc(RC.voice)}</dt><dd data-f="voice">${esc(r.voice)}</dd></div>` : ""}
          ${r.equity || RC.equityAlways ? `<div><dt>Equity and access</dt><dd data-f="equity">${esc(r.equity)}</dd></div>` : ""}
          <div><dt>Evidence</dt><dd data-f="ev"><ul>${(r.guide || []).filter(id => GATE.passed(id)).map(id => { const s = GATE.get(id); return `<li><b>Guidance.</b> ${esc(s.publisher)}: <a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.title)}<span class="visually-hidden"> (opens in a new tab)</span></a></li>`; }).join("")}${ev.map(e => `<li><b>${esc(T.EV[e.type])}.</b> ${e.note ? esc(e.note) + " " : ""}${e.claims.length ? (RC.claimText ? e.claims.map(id => esc(CL[id].text)).join(" ") + " " : "") + srcLinks(e.claims) : ""}</li>`).join("")}${RC.gapLine && !prop ? `<li>${esc(r.gap)}</li>` : ""}</ul></dd></div>
          ${r.use ? `<div class="fh-use"><dt>Can people actually use this?</dt><dd><dl>${USE.map(([k, l]) => `<div><dt>${l}</dt><dd>${esc(r.use[k] || "Not assessed")}</dd></div>`).join("")}</dl></dd></div>` : `<div><dt>Can people actually use this?</dt><dd>Not assessed yet for this measure. The questions are in <a href="/heat-health-and-equity/#taxonomy">Shared provisions for equitable protection</a>.</dd></div>`}
          <div><dt>Measure before and after</dt><dd data-f="measure">${esc(r.measure)}</dd></div>
          ${RC.cycles ? `<div><dt>Cycles it touches</dt><dd>${(T.CYCLES[r.id] || []).filter(id => LOOPS[id]).map(id => `<a href="/loops/#${esc(id)}">${esc(LOOPS[id])}</a>`).join(" · ") || "None listed."}</dd></div>
          ` : ""}<div><dt>Pairs with</dt><dd>${(r.pair || []).map(recLink).join(" · ") || "None listed."}</dd></div>
        </dl>
      </details>
    </article>`; };

  const FD = cfg.finder;
  const finderStatic = `<div class="fh-tablewrap" role="region" aria-label="Observed conditions and where to look" tabindex="0"><table class="fh-table"><caption>What you observe, why it matters, where to look, what to find out next</caption>
    <thead><tr><th scope="col">If you see</th><th scope="col">Why it matters</th><th scope="col">${esc(FD.look)}</th><th scope="col">${esc(FD.next)}</th></tr></thead>
    <tbody>${T.CONDITIONS.map(c => `<tr id="cond-${esc(c.id)}"><th scope="row">${esc(c.t)}</th><td data-label="Why it matters">${esc(c.why)}</td><td data-label="${esc(FD.look)}">${FD.byFamily ? c.fams.map(f => `<a href="#fam-${esc(famOf(f).slug)}">${esc(famOf(f).t)}</a>`).join("; ") : c.recs.map(recLink).join("; ")}</td><td data-label="${esc(FD.next)}">${esc(c.next)}</td></tr>`).join("")}</tbody></table></div>`;

  const library = `
  <section class="container fh-sec" id="library" aria-labelledby="fh-lib-h">
    ${kicker(cfg.libN || "04", "Compare interventions")}
    <h2 class="hub-h" id="fh-lib-h">The intervention library</h2>
    <p>${cfg.libIntro(X)}</p>
    <details class="fh-evkey"><summary>What the evidence types mean</summary><dl>${Object.keys(T.EV).map(k => `<div><dt>${tag(T.EV[k], k)}</dt><dd>${esc(T.EV_NOTE[k])}</dd></div>`).join("")}</dl></details>${cfg.libGap ? "\n" : ""}
    <div class="fh-finder" id="finder">
      <h3 class="fh-h3">Find measures by what you observe</h3>
      <p>${esc(T.FINDER.intro)}</p>
      <fieldset class="fh-conds" hidden><legend>What do you see?</legend>${T.CONDITIONS.map(c => `<label><input type="checkbox" value="${esc(c.id)}"> ${esc(c.t)}</label>`).join("")}</fieldset>
      <div class="fh-results" aria-live="polite" hidden></div>
      <details class="fh-findertable" open><summary>All conditions as a table</summary>${finderStatic}</details>
    </div>${cfg.libGap ? "\n" : ""}
    <nav class="fh-fams" aria-label="Intervention families"><ul>${T.FAMILIES.map(f => `<li><a href="#fam-${esc(f.slug)}" data-fam="${esc(f.id)}"><span aria-hidden="true">${esc(f.id)}</span>${esc(f.t)}</a></li>`).join("")}</ul></nav>
    <div class="fh-tray" hidden aria-live="polite"></div>
    ${T.FAMILIES.map(f => `<section class="fh-fam" id="fam-${esc(f.slug)}" aria-labelledby="fam-${esc(f.slug)}-h" data-fam="${esc(f.id)}">
      <h3 class="fh-famh" id="fam-${esc(f.slug)}-h"><span aria-hidden="true">${esc(f.id)}</span>${esc(f.t)}</h3>
      <p class="fh-famd">${esc(f.d)}${cfg.famNote ? cfg.famNote(f) : ""}</p>
      <div class="fh-recs">${T.RECORDS.filter(r => r.fam === f.id).map(recCard).join("")}</div>
    </section>`).join("")}
    <div class="fh-compare" id="compare" hidden aria-labelledby="fh-cmp-h"><h3 class="fh-h3" id="fh-cmp-h">Compare side by side</h3><div class="fh-cmpbody"></div></div>
    <div class="fh-shortlist" id="shortlist" hidden aria-labelledby="fh-sl-h"><h3 class="fh-h3" id="fh-sl-h">Your shortlist</h3><p class="fh-small">Kept in this browser only.</p><ol class="fh-slist"></ol><p><button type="button" class="btn fh-print-sl">Print the shortlist</button></p></div>
    <noscript><p class="fh-small">With JavaScript on, you can tick conditions to filter the library, compare three measures side by side and print a shortlist. Every record is readable above without it.</p></noscript>
  </section>`;

  const EX = cfg.examples;
  const assess = `
  <section class="container fh-sec" id="assess" aria-labelledby="fh-assess-h">
    ${kicker(EX.n, EX.kicker)}
    <h2 class="hub-h" id="fh-assess-h">${esc(EX.h || "Four worked examples")}</h2>
    <p>${esc(EX.intro)}</p>
    ${T.EXAMPLES.map(e => `<article class="fh-ex" id="${esc(e.id)}" aria-labelledby="${esc(e.id)}-h">
      <h3 id="${esc(e.id)}-h">${esc(e.t)}</h3>${tag(e.tag, "illus")}
      <ol class="fh-flow">
        <li><b>Observed problem</b><p>${esc(e.problem)}</p></li>
        <li><b>Missing information</b><p>${esc(e.missing)}</p></li>
        <li><b>Candidate measures</b><p>${e.measures.map(recLink).join(" · ")}</p></li>
        <li><b>${esc(EX.org)}</b><p>${esc(e.org)}</p></li>
        <li><b>Verification plan</b><p>${esc(e.verify)}</p></li>
      </ol>
    </article>`).join("")}${EX.after ? EX.after(X) : ""}
    ${cfg.worksheetPanel(X)}
  </section>`;

  const used = new Set(T.claimsUsed().filter(id => OK.has(id)));
  const evRows = Object.values(SRC).map(s => ({ s, n: [...used].filter(id => CL[id].rests_on.some(([k]) => k === s.key)).length })).filter(x => x.n);
  const G = cfg.gaps;
  const evTable = `<div class="fh-tablewrap" role="region" aria-label="Evidence table" tabindex="0"><table class="fh-table"><caption>Sources, what kind of evidence each is, where it comes from, and how many statements on this page rest on it</caption>
      <thead><tr><th scope="col">Source</th><th scope="col">Kind</th><th scope="col">Geography</th><th scope="col">Statements</th></tr></thead>
      <tbody>${evRows.map(({ s, n }) => `<tr><th scope="row">${ext(s.url, `${s.publisher}: ${s.title} (${s.year})`)}</th><td data-label="Kind">${esc(s.kind)}</td><td data-label="Geography">${esc(s.where)}</td><td data-label="Statements">${n}</td></tr>`).join("")}</tbody></table></div>`;
  const evidence = `
  <section class="container fh-sec" id="gaps" aria-labelledby="fh-gaps-h">
    ${kicker("07", "What is not known")}
    <h2 class="hub-h" id="fh-gaps-h">Evidence gaps, stated plainly</h2>
    ${G.before ? G.before(X) + "\n    " : ""}<ul class="fh-list">${T.GAPS.map(g => `<li>${esc(g)}</li>`).join("")}</ul>
    ${G.after(X)}
    <h3 class="fh-h3" id="evidence">The evidence behind this page</h3>
    <p>Every source below passed Common Shade's automated check: the page opened (or its archived copy did) and held each term the ${G.restWord || "statements"} rest on. Passing the check means the source says what is cited, not that the source is right.</p>
    ${G.emptyNote ? (evRows.length ? evTable : `<p>${esc(G.emptyNote)}</p>`) : evTable}
    <p class="fh-small">${G.foot}</p>
  </section>
  <section class="container fh-sec" aria-labelledby="fh-rel-h">
    <h2 class="hub-h" id="fh-rel-h">Related on Common Shade</h2>
    <ul class="fh-related">
${cfg.related.map(([href, b, s]) => `      <li><a href="${esc(href)}"><b>${esc(b)}</b><span>${esc(s)}</span></a></li>`).join("\n")}
    </ul>
  </section>`;

  const parts = { opening, plan, understand, health, library, assess, evidence, extra: cfg.extraSection ? cfg.extraSection(X) : "" };
  const opts = cfg.opts ? `window.FH_OPTS=${JSON.stringify(cfg.opts)};` : "";
  const body = `${hero("Workplaces", esc(T.TITLE), esc(T.SUB))}
  ${cfg.sections.map(s => parts[s]).join("")}
  <script>${opts}window.FH_CONDITIONS=${JSON.stringify(T.CONDITIONS.map(c => ({ id: c.id, t: c.t, why: c.why, fams: c.fams, recs: c.recs, next: c.next })))};window.FH_FAMILIES=${JSON.stringify(T.FAMILIES.map(f => ({ id: f.id, slug: f.slug, t: f.t })))};</script>
  <script src="/factory-heat/factory.js?v=${V}" defer></script>`;
  const css = `\n  <link rel="stylesheet" href="/factory-heat/factory.css?v=${V}">` + (cfg.css ? `\n  <link rel="stylesheet" href="/${T.SLUG}/${cfg.css}?v=${V}">` : "");
  write(T.SLUG, page(T.SLUG, T.TITLE, T.DESC, body, css));

  const ws = cfg.worksheet(X);
  write(T.WORKSHEET.slug, page(T.WORKSHEET.slug, ws.title, ws.desc, ws.body, css));

  if (left.size) console.warn(`${cfg.name}: ${cfg.leftWord || "left out"} passages resting on unconfirmed claims: ${[...left].join(", ")}`);
  if (cfg.summary) console.log(cfg.summary({ used, evRows }));
  return { used, evRows };
}

module.exports = { build, load, evidenceOf };
