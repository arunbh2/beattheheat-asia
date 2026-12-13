// Builds the two system lenses in the Understand section, /understand/cooling-trap/ and /understand/food-and-agriculture/,
// from tools/system-lenses-text.js: line by line in the documents' own checked words (batch 2026-12-system-lenses), a
// table per page whose rows carry the same gate, Common Shade's labelled reading, labelled proposals, open questions,
// limits, and every document on the owner's lists with its kind and its own check (linked only once it passed). The page
// shape is the Fund lenses' (lensPages() in tools/build-fund-lenses.js, which also writes the shared stylesheet). Also
// writes the two source lists as open data in /data/static/ (bibliographic fields and check status only). Called by
// tools/build-pages.js after build-fund-lenses.js.
"use strict";
const fs = require("fs"), path = require("path");
const T = require("./system-lenses-text.js"), G = require("./source-gate.js"), FL = require("./build-fund-lenses.js");
const SC = require("./signals-context.js");
const LISTS = [["cooling-trap-sources", "Cooling markets, refrigerants and passive cooling"], ["food-and-agriculture-sources", "Extreme heat in the food system: seeds, livestock, cold chains and food prices"]];

function documents(ROOT) {
  return FL.withPrimaries(base(ROOT), FL.primaries(T, d => d.page === "/understand/cooling-trap/" ? "cooling-trap-sources" : "food-and-agriculture-sources"));
}
function base(ROOT) {
  return LISTS.flatMap(([f]) => { const j = JSON.parse(fs.readFileSync(path.join(ROOT, "research", "2026-12", "system-lenses", `${f}-as-shared.json`), "utf8")); return j.sources.map(s => Object.assign({ list: f, page: j._meta.target_page }, s)); })
    .map(s => { const sid = T.id(s.id), g = G.get(sid);
      const status = g && (G.passed(sid) || G.found(sid, (g.expect || []).slice(0, 1))) ? "checked" : "not confirmed";
      return { id: s.id, sid, title: s.title, institution: s.institution, place: s.country_or_bloc, year: s.year, date: s.date, tier: s.tier, page: s.page, list: s.list, url: (g && g.url) || s.url, status }; })
    .sort((a, b) => a.year - b.year || a.institution.localeCompare(b.institution));
}

// "On the map": the cycles, routes and levers a lens touches, named from data/core so the words match the map
function onMap(p, esc, ROOT) {
  const core = f => JSON.parse(fs.readFileSync(path.join(ROOT, "data", "core", f + ".json"), "utf8"));
  const L = core("LOOPS"), S = core("STORIES"), V = core("LEVERS"), C = core("CONSEQUENCES");
  const name = id => { const c = C.find(x => x.id === id); return c ? c.label.replace(/\n/g, " ") : id; };
  const need = (x, kind, id) => { if (!x) throw new Error(`system lenses: ${p.slug} names ${kind} "${id}", which is not on the map`); return x; };
  const cyc = p.MAP.cycles.map(id => need(L.find(l => l.id === id), "cycle", id)).map(l => `<li><a href="/story/#loop-${esc(l.id)}"><b>${esc(l.name)}</b></a> <span class="sol-note">A cycle${l.evidence === "emerging" ? ", evidence emerging" : ""}: ${esc(l.path.map(name).join(" → "))}, and round again.</span> ${esc(l.summary)}</li>`).join("");
  const rts = p.MAP.routes.map(id => [id, need(S[id], "route", id)]).map(([id, r]) => `<li><a href="/story/#route-${esc(id)}"><b>${esc(r.title)}</b></a> <span class="sol-note">${esc(r.kicker === "Across systems" ? "A route across systems" : r.kicker)}, ${r.steps.length} steps.</span> ${esc(r.steps[r.steps.length - 1].text)}</li>`).join("");
  const lev = p.MAP.levers.map(id => need(V.find(v => v.id === id), "lever", id)).map(v => `<li><a href="/actions/#${esc(v.id)}"><b>${esc(v.title)}</b></a> <span class="sol-note">Breaks ${esc(name(v.edge[0]))} → ${esc(name(v.edge[1]))}</span>${(v.watch || []).length ? ` <span class="sol-note">Watch for: ${esc(v.watch[0].text)}</span>` : ""}</li>`).join("");
  return `<section class="br-s" id="on-the-map"><h2>${esc(T.MAP_WORDS.h)}</h2><p class="br-lede">${esc(T.MAP_WORDS.lede)}</p>
      <h3>Cycles</h3><ul class="br-ex">${cyc}</ul><h3>Routes, not cycles</h3><ul class="br-ex">${rts}</ul><h3>Where it can break</h3><ul class="br-ex">${lev}</ul></section>`;
}
// the opening's route into the argument: the cycle the lens follows, named and drawn from data/core, with the map link
function cycleRoute(p, esc, ROOT) {
  const core = f => JSON.parse(fs.readFileSync(path.join(ROOT, "data", "core", f + ".json"), "utf8"));
  const L = core("LOOPS"), C = core("CONSEQUENCES"), l = L.find(x => x.id === p.MAP.cycles[0]);
  if (!l) throw new Error(`system lenses: ${p.slug} has no cycle on the map for its opening`);
  const name = id => { const c = C.find(x => x.id === id); return c ? c.label.replace(/\n/g, " ") : id; };
  return `<b>The cycle this page follows:</b> ${esc(l.name)}, where ${esc(l.path.map(name).join(" → "))}, and round again. <a href="/story/#loop-${esc(l.id)}">See it on the systems map</a> · <a href="#on-the-map">Every cycle and route this page touches</a>`;
}
// the end of the page: one next task (the cycle on the map), and two related places
function next(p, esc) {
  return `<nav class="cs-next" aria-label="Next"><p class="cs-next__k">Next</p><a class="cs-next__go" href="/story/#loop-${esc(p.MAP.cycles[0])}">Follow this cycle on the systems map</a><a href="/actions/">Where cycles can break</a><a href="/evidence-map/">How sure the evidence is</a></nav>`;
}
// "Moving now in this field": Signals records with the lens's topic, read at each build
function moving(p, esc) {
  const topic = p.tag.toLowerCase(), t = SC.topicList(esc, topic);
  return `<section class="br-s" id="moving"><h2>${esc(T.MAP_WORDS.moving)}</h2><p class="br-lede">${esc(T.MAP_WORDS.movingLede)}</p>${t.n ? t.html : `<p>No development on this topic is tracked on Signals yet.</p>`}
      <p><a href="/signals/?topic=${esc(topic)}">${t.n > 6 ? `All ${t.n} on Signals` : "On Signals, with the evidence"}</a></p></section>`;
}

module.exports = function build({ page, write, esc, ROOT }) {
  const V = (fs.readFileSync(path.join(ROOT, "index.html"), "utf8").match(/styles\.css\?v=(\d+)/) || [, "1"])[1];
  const HEAD = `<link rel="stylesheet" href="/a-livable-future/wb-heat.css?v=${V}"><link rel="stylesheet" href="/fund/fund-lenses.css?v=${V}">`;
  const D = documents(ROOT);
  const out = FL.lensPages(T, D, { section: "Understand", sibs: "The other system lenses", data: "cooling-trap-sources", also: require("./fund-lenses-text.js").PAGES,
    extraNav: p => [["on-the-map", T.MAP_WORDS.h], ["moving", T.MAP_WORDS.moving]], extra: p => onMap(p, esc, ROOT) + moving(p, esc),
    route: p => cycleRoute(p, esc, ROOT), next: p => next(p, esc) }, { page, write, esc, ROOT, HEAD });
  fs.mkdirSync(path.join(ROOT, "data", "static"), { recursive: true });
  for (const [f, name] of LISTS) {
    const rows = D.filter(d => d.list === f).map(d => ({ id: d.id, title: d.title, institution: d.institution, place: d.place, year: d.year, date: d.date, kind: T.TIER_SHORT[d.tier], tier: d.tier, page: `${T.SITE}${d.page}`, url: d.url, check: d.status }));
    const body = { _meta: { name: `Common Shade: ${name} in South and Southeast Asia, documents read`, licence: "CC BY 4.0 for this index; each document remains with its issuing institution", source: `${T.SITE}/sources/#system-lenses`, check: "checked = the document opened and its own words were found by Common Shade's source check; not confirmed = it could not be checked automatically. A summary of each document is not included: a page line appears only where the document's own words were found.", tiers: T.TIERS, records: rows.length }, sources: rows };
    const txt = JSON.stringify(body, null, 1) + "\n";
    if (Buffer.byteLength(txt) > 100 * 1024) throw new Error(`system-lenses: data/static/${f}.json is over 100 KB`);
    fs.writeFileSync(path.join(ROOT, "data", "static", `${f}.json`), txt);
  }
  return out;
};
// "Where this city's food comes from" on the city pages FOODSHED names (between <!--fs-ctx--> markers, safe to rerun),
// called at the end of tools/build-static.js once the city pages exist
module.exports.context = function (ROOT, esc = x => String(x).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;")) {
  const F = T.FOODSHED, done = [];
  for (const c of F.cities) {
    const file = path.join(ROOT, "cities", c, "index.html"); if (!fs.existsSync(file)) continue;
    let h = fs.readFileSync(file, "utf8").replace(/\n?\s*<!--fs-ctx-->[\s\S]*?<!--\/fs-ctx-->/, ""); const at = h.lastIndexOf("</main>"); if (at < 0) continue;
    const block = `\n  <!--fs-ctx--><section class="container hub" aria-label="Where the food comes from"><p class="hub-p"><b>Where the food comes from.</b> ${esc(F.text)} <a href="${F.link[0]}">${esc(F.link[1])}</a> · <a href="/understand/food-and-agriculture/#prices">From a hot field to a city's prices</a> · <a href="${F.route[0]}">${esc(F.route[1])}</a></p></section><!--/fs-ctx-->`;
    fs.writeFileSync(file, h.slice(0, at) + block + "\n" + h.slice(at)); done.push(c);
  }
  return done;
};
module.exports.documents = documents;
module.exports.LISTS = LISTS;
