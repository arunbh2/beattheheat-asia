// Common Shade: "Where will the water and shade come from?" (/cities/land-water-and-heat/), a guided path from a
// question about a place to a field brief. Records and gate: tools/land-water.js. Words: tools/land-water-text.js.
//   page()     the guide (called by build-pages.js)
//   invite(c)  the one invitation on an Indian city's page (called by the city loop in build-static.js); "" elsewhere
//   cityMd(c)  the same words for the text files
//   sheets()   the blank and the filled-in brief to print (read by build-print.js)
//   md()       the guide in llms-full.txt
"use strict";
const ORIGIN = require("./site-origin.js");
const fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, ".."), M = require("./land-water.js"), T = require("./land-water-text.js"), CORE = M.CORE;
const esc = s => String(s == null ? "" : s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const day = d => new Date(d + "T00:00:00Z").toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
const ext = (u, t) => `<a href="${esc(u)}" target="_blank" rel="noopener noreferrer">${esc(t)}<span class="visually-hidden"> (opens in a new tab)</span></a>`;
const cities = () => JSON.parse(fs.readFileSync(path.join(ROOT, "data", "core", "LIVE_CITIES.json"), "utf8"));
const V = () => (fs.readFileSync(path.join(ROOT, "index.html"), "utf8").match(/styles\.css\?v=(\d+)/) || [, "1"])[1];
const KIND = { documented: "Described by the provider", modelled: "Modelled", field: "Reported from a field visit", record: "Official or technical record", press: "News report" };
let R = null, SOL = null;
function load() {
  if (R) return R;
  const r = M.records(); SOL = new Map((S => [...S.published(), ...S.sxPublished()])(require("./solution-records.js")).map(s => [s.id, s]));
  const bad = M.problems(r, { cities: cities(), sols: SOL });
  if (bad.length) throw new Error("land and water guide: fix data/land-water-heat/\n  " + bad.join("\n  "));
  return (R = r);
}
const cite = l => { const s = M.source(l.src); return `<span class="lw-src">${esc(KIND[l.kind])}${l.asOf ? `, ${esc(l.asOf)}` : ""}. Source: ${ext(s.url, `${s.publisher}, ${s.title}`)}</span>`; };
const evid = ls => ls.length ? `<ul class="lw-lines">${ls.map(l => `<li>${esc(l.text)} ${cite(l)}</li>`).join("")}</ul>` : "";
const ul = (a, c) => `<ul${c ? ` class="${c}"` : ""}>${a.map(x => `<li>${esc(x)}</li>`).join("")}</ul>`;

function card(l, r) {
  const W = T.PAGE, trust = M.lines([...l.claims, ...(l.more || [])]), about = M.lines(r.claims);
  return `<article class="cs-card lw-map" data-country="${esc(r.countries.join(" "))}"><h4>${esc(l.name)}</h4>
    <p class="lw-meta">${esc(r.name)} · ${esc(r.provider)} · India</p>
    <dl class="lw-dl"><div><dt>${W.can}</dt><dd>${esc(l.can)}</dd></div><div><dt>${W.cannot}</dt><dd>${esc(l.cannot)}</dd></div><div><dt>${W.bring}</dt><dd>${esc(l.bring)}</dd></div></dl>
    <p class="lw-meta">Covers: ${esc(l.unit)}. Period: ${esc(l.period.replace(/\.$/, ""))}. ${esc(r.access)}</p>
    <p class="lw-open">${ext(r.url, `Open ${r.name}`)}</p>
    <details class="lw-fold"><summary>${W.how}</summary><ol>${r.steps.map(s => `<li>${esc(s)}</li>`).join("")}</ol><p>On this card: ${esc(l.tab)}. ${esc(r.noLink)}</p></details>
    <details class="lw-fold"><summary>${W.good}</summary><p>Opened on ${day(r.checked)}. ${esc(r.tested)} ${esc(r.licence)}</p>${evid([...trust, ...about])}</details></article>`;
}
function journey(j, i, S) {
  const W = T.PAGE, id = j.id, maps = S.layers.filter(l => j.layers.includes(l.id)), by = Object.fromEntries(S.resources.map(r => [r.id, r]));
  const h = (n, sfx) => `<h3 id="${id}-${sfx}"><span class="lw-n">Step ${n}</span> ${esc(W.steps[n - 1])}</h3>`;
  return `<details class="lw-j" id="${id}" data-journey="${id}"><summary><span class="lw-j__q">${esc(j.question)}</span><span class="lw-j__s">${esc(j.short)}</span></summary><div class="lw-j__in">
  <p class="lw-ways"><a href="#${id}-link">${W.site}</a> <span>${W.siteNote}</span><br><a href="#${id}-map">${W.wide}</a> <span>${W.wideNote}</span></p>
  <p class="cs-note cs-note--example"><span class="cs-note__label">${W.scene}</span> ${esc(j.scene)}</p>
  <section aria-labelledby="${id}-start">${h(1, "start")}${ul(j.start)}</section>
  <section aria-labelledby="${id}-map">${h(2, "map")}<div class="lw-here" data-here hidden></div>${maps.length ? `<p data-india>${W.india}</p><div class="lw-maps" data-maps>${maps.map(l => card(l, by[l.resource])).join("")}</div><p>${W.fails} <a href="${W.moreUrl}">${W.more}</a>.</p>` : `<p>No map is offered here at the moment. Go to step 3.</p>`}</section>
  <section aria-labelledby="${id}-link">${h(3, "link")}<p class="lw-ask">${esc(j.link.ask)}</p>
    <dl class="lw-dl"><div><dt>${W.firstRecord}</dt><dd>${esc(j.link.record)}</dd></div><div><dt>${W.whoHolds}</dt><dd>${esc(j.link.who)}</dd></div></dl>
    <p class="lw-lab">${W.askList}</p>${ul(j.link.list)}
    <div class="cs-note cs-note--watch"><p class="cs-note__label">${W.unknownLabel}</p><p>“${esc(j.link.unknown)}”</p><p class="lw-js" hidden><button type="button" class="lw-btn" data-unknown="${esc(j.link.unknown)}">${W.unknownBtn}</button> <span role="status" class="lw-say"></span></p></div></section>
  <section aria-labelledby="${id}-walk">${h(4, "walk")}<div class="lw-two"><div><p class="lw-lab">${W.look}</p>${ul(j.walk.list)}</div><div><p class="lw-lab">${W.askPeople}</p>${ul(j.walk.ask)}</div></div><p>${esc(j.walk.instead)}</p><p class="lw-meta">${W.care}</p></section>
  <section aria-labelledby="${id}-next">${h(5, "next")}<dl class="lw-dl lw-opts">${j.options.map(([a, b]) => `<div><dt>${esc(a)}</dt><dd>${esc(b)}</dd></div>`).join("")}</dl>
    ${j.apart ? `<p class="lw-lab">${W.apart}</p><dl class="lw-dl">${j.apart.map(([a, b]) => `<div><dt>${esc(a)}</dt><dd>${esc(b)}</dd></div>`).join("")}</dl>` : ""}
    <p class="lw-lab">${W.measure}</p><p>${esc(j.measure.what)}.</p><dl class="lw-dl"><div><dt>${W.top}</dt><dd>${esc(j.measure.top)}</dd></div><div><dt>${W.bottom}</dt><dd>${esc(j.measure.bottom)}</dd></div><div><dt>${W.not}</dt><dd>${esc(j.measure.not)}</dd></div></dl>
    <p><strong>${W.costs}:</strong> ${esc(j.cost)} ${W.costNote}</p>
    <p class="lw-lab">${W.sols}</p><ul class="lw-links">${j.solutions.map(s => `<li><a href="/solutions/${esc(s.id)}/">${esc(SOL.get(s.id).name)}</a></li>`).join("")}</ul>
    <p class="lw-lab">${W.next}</p><ul class="lw-links">${j.next.map(([u, t]) => `<li><a href="${esc(u)}">${esc(t)}</a></li>`).join("")}</ul>
    <p><a class="lw-btn lw-btn--go" href="#${T.BRIEF.id}">${W.briefBtn}</a></p></section></div></details>`;
}
// what was found for one city: the area on the map, then the water source as the records state it, then the gap
function placeBody(c, p) {
  const W = T.PLACES, x = Object.assign({}, p.explorer, { day: day(p.explorer.tested) }), el = M.eligible(c, R.places);
  const s = M.lines(p.supply), mapT = el.landscape ? W.around(c.name, x) + (x.note ? " " + x.note : "") : x.listed ? W.part(c.name, x) : W.not(x);
  return { map: mapT, supply: s, none: W.noSupply, unknown: p.unknown };
}
const placeHtml = b => `<p><strong>${T.PLACES.mapH}.</strong> ${esc(b.map)}</p><p><strong>${T.PLACES.supplyH}.</strong>${b.supply.length ? "" : " " + esc(b.none)}</p>${evid(b.supply)}${b.supply.length ? `<p>${esc(T.PLACES.tap)}</p>` : ""}${b.unknown ? `<p><strong>${T.PLACES.unknownH}.</strong> ${esc(b.unknown)}</p>` : ""}`;

function body() {
  const D = load(), S = M.shown(D), P = T.PAGE, B = T.BRIEF, cs = cities(), byId = Object.fromEntries(cs.map(c => [c.id, c]));
  const list = D.places.slice().sort((a, b) => a.name.localeCompare(b.name));
  return `<article class="container br lw" id="lw">
  <header class="cs-opening"><p class="cs-eyebrow"><a href="/cities/">Cities</a> · ${esc(P.eyebrow)}</p><h1>${esc(P.title)}</h1><p class="cs-lede">${esc(P.lede)}</p></header>
  <section aria-labelledby="pick"><h2 id="pick">${esc(P.pick)}</h2><p>${esc(P.pickNote)}</p>
    <p class="lw-js lw-place" hidden><label for="lw-city">Place, if you have one in mind</label> <select id="lw-city" autocomplete="off"><option value="">Not chosen</option>${list.map(p => `<option value="${p.id}">${esc(p.name)}, India</option>`).join("")}<option value="india">Another place in India</option><option value="outside">Outside India</option></select></p>
    ${D.journeys.map((j, i) => journey(j, i, S)).join("\n  ")}</section>
  <section class="lw-sec" id="${B.id}" aria-labelledby="brief-h"><h2 id="brief-h">${esc(B.h)}</h2><p>${esc(B.lede)}</p>
    <ul class="lw-links"><li><a href="/print/${T.SHEETS.blank.slug}/">${B.blank}</a></li><li><a href="/print/${T.SHEETS.example.slug}/">${B.example}</a></li></ul>
    <noscript><p class="cs-note cs-note--limit"><span class="cs-note__label">Without JavaScript</span> ${esc(B.noscript)}</p></noscript>
    <form id="lw-form" class="lw-form" autocomplete="off" hidden><p class="lw-meta">${esc(B.privacy)}</p>
      ${CORE.QUESTIONS.map(([k, q, hint], i) => `<div class="lw-f"><label for="lw-${k}">${i + 1}. ${esc(q)}</label>${hint ? `<p class="lw-meta" id="lw-${k}-d">${esc(hint)}</p>` : ""}<textarea id="lw-${k}" data-q="${k}" rows="2" maxlength="2000"${hint ? ` aria-describedby="lw-${k}-d"` : ""}></textarea></div>`).join("\n      ")}
      <p class="lw-acts"><button type="button" class="lw-btn lw-btn--go" data-do="show">${B.show}</button> <button type="button" class="lw-btn" data-do="copy">${B.copy}</button> <button type="button" class="lw-btn" data-do="print">${B.print}</button></p>
      <p class="lw-acts"><button type="button" class="lw-btn" data-do="save">${B.save}</button> <button type="button" class="lw-btn" data-do="open" hidden>${B.open}</button> <button type="button" class="lw-btn" data-do="del" hidden>${B.del}</button> <button type="button" class="lw-btn" data-do="clear">${B.clear}</button></p>
      <p id="lw-status" role="status" class="lw-say"></p></form>
    <div id="lw-paper" class="lw-paper" tabindex="-1" hidden aria-label="Your field brief" role="region"></div>
    <p>${esc(B.carry)} <a href="/plan/field-check/">What to check on the ground</a></p></section>
  <section class="lw-sec" id="${T.PLACES.id}" aria-labelledby="places-h"><h2 id="places-h">${esc(T.PLACES.h)}</h2><p>${esc(T.PLACES.lede)}</p>
    ${list.map(p => `<details class="lw-fold lw-pl" id="place-${p.id}"><summary>${esc(p.name)}</summary><div data-place="${p.id}" data-route="${M.eligible(byId[p.id], D.places).route}">${placeHtml(placeBody(byId[p.id], p))}</div><p><a href="/cities/${p.id}/">${esc(p.name)}: heat, plans and cycles</a></p></details>`).join("\n    ")}
    <p>${esc(T.PLACES.other)}</p><p>${esc(B.correct)} <a href="/corrections/">Corrections</a></p>
    <details class="lw-fold" id="${T.TEAMS.id}"><summary>${esc(T.TEAMS.h)}</summary><p>${esc(T.TEAMS.lede)}</p>${T.TEAMS.parts.map(([t, w, k]) => `<h3>${esc(t)}</h3><p>${esc(w)}</p>${evid(M.lines(k))}`).join("")}</details></section>
</article>`;
}
function page({ page: pg, write }) {
  R = null; const v = V();
  const head = `<link rel="stylesheet" href="/a-livable-future/wb-heat.css?v=${v}"><link rel="stylesheet" href="/cities/land-water-and-heat/guide.css?v=${v}"><script src="/cities/land-water-and-heat/core.js?v=${v}" defer></script><script src="/cities/land-water-and-heat/guide.js?v=${v}" defer></script>`;
  write(T.PAGE.slug, pg(T.PAGE.slug, T.PAGE.title, T.PAGE.desc, body(), head));
  const D = load(), held = M.heldKeys(), all = cities();
  console.log(`land, water and heat guide: ${D.journeys.length} questions, ${M.shown(D).layers.length} of ${D.layers.length} map layers, ${D.places.length} Indian cities assessed (${all.filter(c => M.eligible(c, D.places).landscape).length} with map figures)${held.length ? `; lines held until their words are found: ${held.join(", ")}` : ""}`);
}

// ---- the invitation on a city page ----
function inviteOf(c) {
  const D = load(), e = M.eligible(c, D.places); if (e.route === "none") return null;
  const j = e.place ? e.place.journey : "market-water", I = T.INVITE[j], live = e.landscape && M.shown(D).layers.length;
  return { h: I.h, text: live ? I.landscape(c.name) : I.field(c.name), go: I.go, href: `${T.URL}?city=${c.id}#${j}` };
}
const invite = c => { const i = inviteOf(c); return i ? `<section class="cs-card" id="land-water" aria-labelledby="land-water-h"><h2 id="land-water-h">${esc(i.h)}</h2><p>${esc(i.text)}</p><p><a href="${esc(i.href)}">${esc(i.go)} <span aria-hidden="true">→</span></a></p></section>` : ""; };
const cityMd = c => { const i = inviteOf(c); return i ? [`#### ${i.h}`, `${i.text} ${i.go}: ${ORIGIN.SITE}${i.href}`] : []; };

// ---- the printed briefs ----
const row = (q, inner) => `<div style="break-inside:avoid;border-top:1px solid #C9CDD2;padding:3px 0"><b>${q}</b>${inner}</div>`;
function sheets() {
  const Q = CORE.QUESTIONS, B = T.SHEETS.blank, E = T.SHEETS.example;
  const blank = Q.map(([, q], i) => row(`${i + 1}. ${esc(q)}`, `<div style="height:${i === 0 || i === 3 || i === 9 ? 40 : 32}px"></div>`)).join("");
  const done = `<p><b>${esc(T.EXAMPLE.title)}.</b> ${esc(T.EXAMPLE.note)}</p>` + Q.map(([k, q], i) => row(`${i + 1}. ${esc(q)}`, `<div>${esc(T.EXAMPLE.a[k])}</div>`)).join("");
  const end = `<p>Leave out names, home addresses and anything that points to one person. A blank is not a zero or a “no”.</p>`;
  return [Object.assign({ body: blank + end, live: `${T.URL}#brief` }, B), Object.assign({ body: done, live: `${T.URL}#brief` }, E)];
}

// ---- llms-full.txt ----
function md(site) {
  const D = load(), S = M.shown(D), W = T.PAGE, src = l => { const s = M.source(l.src); return `${l.text} (${KIND[l.kind]}${l.asOf ? ", " + l.asOf : ""}; ${s.publisher}: ${s.url})`; }, by = Object.fromEntries(S.resources.map(r => [r.id, r])), cs = Object.fromEntries(cities().map(c => [c.id, c]));
  const out = [`## ${W.title} (land, water and heat)\n\n${W.lede}\n\nPage: ${site}${T.URL} · Blank field brief: ${site}/print/${T.SHEETS.blank.slug}/ · Filled-in, invented example: ${site}/print/${T.SHEETS.example.slug}/\n\n${W.india} A map describes an area. It does not say which source supplies a tap, whether water is safe to drink, or whether a place feels cooler.`];
  for (const j of D.journeys) out.push(`### ${j.question}\n\n- ${W.steps[0]}: ${j.start.join(" ")}\n${S.layers.filter(l => j.layers.includes(l.id)).map(l => `- ${W.steps[1]} (${by[l.resource].name}, ${by[l.resource].provider}, India only, ${by[l.resource].url}): ${l.name}. Shows: ${l.can} Does not show: ${l.cannot}`).join("\n")}\n- ${W.steps[2]}: ${j.link.ask} Ask for: ${j.link.record} If no one can say: "${j.link.unknown}"\n- ${W.steps[3]}: ${j.walk.list.join(" ")} ${j.walk.ask.join(" ")} ${j.walk.instead}\n- ${W.steps[4]}: ${j.options.map(([a, b]) => `${a}: ${b}`).join(" ")}\n- ${W.measure}: ${j.measure.what}. ${W.top}: ${j.measure.top}. ${W.bottom}: ${j.measure.bottom}. ${j.measure.not}`);
  out.push(`### How far to trust the maps\n\n${[...new Set([...S.resources.flatMap(r => r.claims), ...S.layers.flatMap(l => [...l.claims, ...(l.more || [])])])].map(M.line).filter(Boolean).map(l => `- ${src(l)}`).join("\n")}`);
  out.push(`### ${T.PLACES.h}\n\n${D.places.map(p => { const b = placeBody(cs[p.id], p); return `- ${p.name}: ${b.map} ${b.supply.length ? b.supply.map(src).join(" ") + " " + T.PLACES.tap : b.none}${b.unknown ? " " + b.unknown : ""}`; }).join("\n")}`);
  out.push(`### ${T.TEAMS.h}\n\n${T.TEAMS.lede}\n\n${T.TEAMS.parts.map(([t, w, k]) => `- ${t}: ${w} ${M.lines(k).map(src).join(" ")}`).join("\n")}`);
  return out.join("\n\n");
}
module.exports = { page, invite, inviteOf, cityMd, sheets, md, load, body };
