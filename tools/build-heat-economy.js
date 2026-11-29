// Common Shade: "Where heat's costs land" (/heat-economy/where-costs-land/), Phase 1 of briefs/heat-economy-1000x-prompt.md.
// body(esc) returns the page body, written by tools/build-economy.js inside the heat economy hub; md(SITE) returns the
// llms-full.txt section. Public records only (tools/heat-economy.js gates every flow); words in tools/heat-economy-text.js.
// The diagram is plain SVG built here, with no library; the list below it says the same in text.
"use strict";
const M = require("./heat-economy.js"), T = require("./heat-economy-text.js");
const SHORT = { workers: "Workers", women: "Women workers", farmers: "Farmers", vendors: "Vendors", carers: "Unpaid carers", households: "Households", children: "Children",
  employers: "Employers", providers: "Providers", cities: "Cities", national: "National govts", funders: "Funders", unstated: "Not stated" };

function diagram(v, esc) {
  const L = v.actorsFirst, C = v.channels, R = v.actorsLand, row = 34, top = 30, H = top + Math.max(L.length, C.length, R.length) * row + 8, W = 340, bw = 98;
  const y = (list, i) => top + i * row + (Math.max(L.length, C.length, R.length) - list.length) * row / 2;
  const xs = [0, 121, 242], node = (x, yy, label, cls) => `<g class="hx-node ${cls}"><rect x="${x}" y="${yy}" width="${bw}" height="26" rx="6"></rect><text x="${x + bw / 2}" y="${yy + 17}" text-anchor="middle">${esc(label)}</text></g>`;
  const a = {}, b = {}; Object.entries(v.links).forEach(([k, n]) => { const [f, c, l] = k.split("|"); a[`${f}|${c}`] = (a[`${f}|${c}`] || 0) + n; b[`${c}|${l}`] = (b[`${c}|${l}`] || 0) + n; });
  const edge = (x1, y1, x2, y2, n) => `<path class="hx-edge" d="M${x1},${y1} C${(x1 + x2) / 2},${y1} ${(x1 + x2) / 2},${y2} ${x2},${y2}" stroke-width="${Math.min(1 + n * 1.2, 8).toFixed(1)}"></path>`;
  const edges = [...Object.entries(a).map(([k, n]) => { const [f, c] = k.split("|"); return edge(xs[0] + bw, y(L, L.indexOf(f)) + 13, xs[1], y(C, C.indexOf(c)) + 13, n); }),
    ...Object.entries(b).map(([k, n]) => { const [c, l] = k.split("|"); return edge(xs[1] + bw, y(C, C.indexOf(c)) + 13, xs[2], y(R, R.indexOf(l)) + 13, n); })].join("");
  const heads = [["First falls on", xs[0]], ["Travels through", xs[1]], ["Ends up with", xs[2]]].map(([t, x]) => `<text class="hx-head" x="${x + bw / 2}" y="16" text-anchor="middle">${t}</text>`).join("");
  return `<svg class="hx-svg" viewBox="0 0 ${W} ${H}" role="img" aria-labelledby="hx-svg-t hx-svg-d"><title id="hx-svg-t">${esc(T.diagram.h)}</title><desc id="hx-svg-d">${esc(T.diagram.note)} The list below the diagram gives the same information.</desc>${heads}${edges}${L.map((k, i) => node(xs[0], y(L, i), SHORT[k], "hx-node--first")).join("")}${C.map((k, i) => node(xs[1], y(C, i), M.CHANNEL[k].short, "hx-node--channel")).join("")}${R.map((k, i) => node(xs[2], y(R, i), SHORT[k], "hx-node--lands")).join("")}</svg>`;
}

function record(f, esc) {
  const ext = (u, l) => `<a href="${esc(u)}" rel="noopener" target="_blank">${esc(l)}<span class="visually-hidden"> (opens in a new tab)</span></a>`;
  const actor = a => a ? M.ACTOR[a].label : T.record.unstated;
  const figs = (f.figures || []).length ? `<div class="fo-tablewrap" role="region" aria-label="${esc(T.record.figures)}" tabindex="0"><table class="fo-table hx-figs"><caption class="hx-cap">${esc(T.record.figures)}</caption><thead><tr>${T.figureCols.map(c => `<th scope="col">${esc(c)}</th>`).join("")}</tr></thead><tbody>${f.figures.map(g => `<tr><th scope="row">${esc(g.value)}</th><td>${esc(g.unit)}</td><td>${esc(g.year)}${g.period ? `, ${esc(g.period)}` : ""}</td><td>${esc(g.scope)}</td><td>${esc(M.METHOD[g.method])}</td></tr>`).join("")}</tbody></table></div>` : "";
  return `<li class="cs-card hx-rec" id="${esc(f.id)}"><p class="hx-meta"><span class="hx-chip">${esc(M.placeLabel(f.place))}</span> <span class="hx-chip">${esc(M.METHOD[f.method])}</span> <span class="hx-chip hx-chip--${esc(f.visibility)}">${esc(M.VISIBILITY[f.visibility].label)}</span></p>
    <p class="hx-text">${esc(f.evidence.text)}</p>${figs}
    <p class="hx-path"><b>${esc(T.record.first)}:</b> ${esc(actor(f.first))} · <b>${esc(T.record.lands)}:</b> ${esc(actor(f.lands))}</p>
    <p class="hx-reading"><b>${esc(T.record.reading)}:</b> ${esc(f.reading)}</p>
    <p class="hx-src">${esc(T.record.source)}: ${f.evidence.sources.map(s => ext(s.url, s.label)).join("; ")}</p></li>`;
}

function body(esc) {
  const bad = M.validate(); if (bad.length) throw new Error("heat economy: " + bad.join("; "));
  const m = M.load(), P = m.public, v = M.views(P), link = f => `<a href="#${esc(f.id)}">${esc(M.placeLabel(f.place))}: ${esc(M.CHANNEL[f.channel].label.toLowerCase())}</a>`;
  const list = v.channels.map(c => `<li><b>${esc(M.CHANNEL[c].label)}:</b> ${Object.entries(v.links).filter(([k]) => k.split("|")[1] === c).map(([k, n]) => { const [f, , l] = k.split("|"); return `${esc(M.ACTOR[f].label)} to ${esc(l === "unstated" ? T.record.unstated.toLowerCase() : M.ACTOR[l].label)} (${n} ${n === 1 ? "record" : "records"})`; }).join("; ")}</li>`).join("");
  const landsGroups = v.actorsLand.map(a => ({ a, fl: P.filter(f => (f.lands || "unstated") === a) }));
  return `
      <section class="cty-s"><p class="he-intro">${esc(T.how)}</p>
        <div class="cs-note cs-note--limit"><p class="cs-note__label">What adaptation cannot do</p><ul class="he-list">${T.limits.map(l => `<li>${esc(l)}</li>`).join("")}</ul></div></section>
      <section class="cty-s" aria-labelledby="hx-d-h"><h2 id="hx-d-h">${esc(T.diagram.h)}</h2><p class="he-intro">${esc(T.diagram.note)}</p>
        <figure class="hx-diagram">${diagram(v, esc)}</figure>
        <details class="hx-list"><summary>${esc(T.diagram.table)}</summary><ul class="he-list">${list}</ul></details></section>
      <section class="cty-s" aria-labelledby="hx-v-h"><h2 id="hx-v-h">${esc(T.visibility.h)}</h2><p class="he-intro">${esc(T.visibility.lede)}</p>
        <div class="he-roles">${v.byVisibility.map(g => `<div class="he-role"><h3>${esc(g.label)} <span class="he-n">${g.flows.length}</span></h3><p>${esc(g.note)}</p><ul class="hx-links">${g.flows.map(f => `<li>${link(f)}</li>`).join("")}</ul></div>`).join("")}</div>
        <p class="sol-caveat">${esc(T.editorial)}</p></section>
      <section class="cty-s" aria-labelledby="hx-c-h"><h2 id="hx-c-h">${esc(T.channels.h)}</h2>
        ${v.byChannel.filter(c => c.flows.length).map(c => `<h3 id="ch-${esc(c.id)}">${esc(c.label)} <span class="he-n">${c.flows.length}</span></h3><ul class="hx-recs">${c.flows.map(f => record(f, esc)).join("")}</ul>`).join("")}
        ${v.empty.length ? `<p class="he-intro"><b>${esc(T.channels.none)}</b> ${esc(v.empty.join(", "))}. ${esc(T.channels.noneNote)}</p>` : ""}</section>
      <section class="cty-s" aria-labelledby="hx-l-h"><h2 id="hx-l-h">${esc(T.lands.h)}</h2><p class="he-intro">${esc(T.lands.lede)}</p>
        <div class="he-roles">${landsGroups.map(g => `<div class="he-role"><h3>${esc(g.a === "unstated" ? T.record.unstated : M.ACTOR[g.a].label)} <span class="he-n">${g.fl.length}</span></h3><ul class="hx-links">${g.fl.map(f => `<li>${link(f)}</li>`).join("")}</ul></div>`).join("")}</div></section>
      <section class="cty-s"><h2>${esc(T.next.h)}</h2><ul class="he-list">${T.next.items.map(x => `<li>${esc(x)}</li>`).join("")}</ul>
        <p class="sol-caveat">${esc(T.build)}${m.held.length ? ` ${m.held.length} ${m.held.length === 1 ? "record is" : "records are"} held back.` : ""} Related: <a href="/paying-for-protection/">paying for heat protection</a>, <a href="/rest-without-losing-income/">rest without losing income</a>, <a href="/social-protection/">who could help a household through a hot season</a>, <a href="/living-knowledge/conditions/">what lets people use a practice</a>.</p></section>`;
}

// "Who keeps it running" (/heat-economy/who-keeps-it-running/): the role ledger, Phase 3
const UNPAID_TO = ["workers", "women", "farmers", "carers", "vendors", "households", "children"];
function ledgerBody(esc) {
  const bad = M.checkProtections(M.protections().all); if (bad.length) throw new Error("heat economy ledger: " + bad.join("; "));
  const L = T.ledger, P = M.protections().public, F = M.load().public, who = l => l.length ? l.map(a => esc(M.ACTOR[a].label)).join(", ") : `<span class="he-gap">${esc(L.none)}</span>`;
  const evi = p => p.ev.map(e => e.kind === "flow" ? `<a href="/heat-economy/where-costs-land/#${esc(e.id)}">${esc(e.text)}</a>` : esc(e.text)).map(x => `<li>${x}</li>`).join("");
  const orphans = P.filter(p => p.recurring && p.running_payer !== "named"), splits = P.filter(p => p.split);
  const unpaid = F.filter(f => f.visibility === "uncovered" && UNPAID_TO.includes(f.lands || f.first));
  const card = p => `<li class="cs-card hx-rec" id="${esc(p.id)}"><h3 class="hx-ph">${esc(p.label)}</h3>
      <dl class="hx-roles">${Object.entries(M.ROLE).map(([k, l]) => `<div><dt>${esc(l)}</dt><dd>${(p.na || []).includes(k) ? "Not applicable" : who(p.roles[k])}</dd></div>`).join("")}</dl>
      <p class="hx-meta"><span class="hx-chip hx-chip--${p.running_payer === "named" ? "routine" : "uncovered"}">${esc(M.RUNNING[p.running_payer])}</span></p>
      ${p.split ? `<p class="hx-reading"><b>Where roles differ:</b> ${esc(p.split)}</p>` : ""}
      <p class="hx-reading"><b>${esc(L.reading)}:</b> ${esc(p.reading)}</p>
      <details class="hx-list"><summary>${esc(L.evidence)} (${p.ev.length})</summary><ul class="hx-links">${evi(p)}</ul></details></li>`;
  return `
      <section class="cty-s"><p class="he-intro">${esc(L.how)}</p>
        <div class="cs-note cs-note--limit"><p class="cs-note__label">What adaptation cannot do</p><ul class="he-list">${T.limits.slice(0, 2).map(l => `<li>${esc(l)}</li>`).join("")}</ul></div></section>
      <section class="cty-s" aria-labelledby="hx-o-h"><h2 id="hx-o-h">${esc(L.orphans.h)} <span class="he-n">${orphans.length}</span></h2><p class="he-intro">${esc(L.orphans.lede)}</p>
        <ul class="hx-links">${orphans.map(p => `<li><a href="#${esc(p.id)}">${esc(p.label)}</a>: ${esc(M.RUNNING[p.running_payer].toLowerCase())}</li>`).join("")}</ul></section>
      <section class="cty-s" aria-labelledby="hx-s-h"><h2 id="hx-s-h">${esc(L.split.h)} <span class="he-n">${splits.length}</span></h2><p class="he-intro">${esc(L.split.lede)}</p>
        <ul class="he-list">${splits.map(p => `<li><a href="#${esc(p.id)}">${esc(p.label)}</a>: ${esc(p.split)}</li>`).join("")}</ul></section>
      <section class="cty-s" aria-labelledby="hx-u-h"><h2 id="hx-u-h">${esc(L.unpaid.h)} <span class="he-n">${unpaid.length}</span></h2><p class="he-intro">${esc(L.unpaid.lede)}</p>
        <ul class="he-list">${unpaid.map(f => `<li><a href="/heat-economy/where-costs-land/#${esc(f.id)}">${esc(M.placeLabel(f.place))}</a>: ${esc(f.reading)}</li>`).join("")}</ul>
        <p class="sol-caveat">${esc(T.editorial)}</p></section>
      <section class="cty-s" aria-labelledby="hx-t-h"><h2 id="hx-t-h">${esc(L.table)} <span class="he-n">${P.length}</span></h2>
        <ul class="hx-recs">${P.map(card).join("")}</ul>
        <p class="sol-caveat">${esc(L.solutions)} <a href="/solutions/">Solutions library</a> · <a href="/living-knowledge/">Living Knowledge</a> · <a href="/heat-economy/where-costs-land/">Where heat's costs land</a></p></section>`;
}
function ledgerMd(SITE) {
  const L = T.ledger, P = M.protections().public, who = l => l.length ? l.map(a => M.ACTOR[a].label).join(", ") : L.none;
  return [`## ${L.title}`, "", L.lede, "", `${SITE}/heat-economy/who-keeps-it-running/`, "", L.how, "",
    ...P.map(p => `- ${p.label}: ${Object.entries(M.ROLE).map(([k, l]) => `${l}: ${(p.na || []).includes(k) ? "not applicable" : who(p.roles[k])}`).join("; ")}. ${M.RUNNING[p.running_payer]}.${p.split ? ` Where roles differ: ${p.split}` : ""} Common Shade's reading: ${p.reading}`), ""].join("\n");
}
function md(SITE) {
  const m = M.load(), P = m.public, v = M.views(P);
  return [`## ${T.title}`, "", T.lede, "", `${SITE}/heat-economy/where-costs-land/`, "", T.how, "", ...T.limits.map(l => `- ${l}`), "",
    ...v.byChannel.filter(c => c.flows.length).flatMap(c => [`### ${c.label}`, "", ...c.flows.map(f => `- ${M.placeLabel(f.place)}: ${f.evidence.text}${(f.figures || []).length ? ` Figures: ${f.figures.map(g => `${g.value} (${g.unit}; ${g.year}${g.period ? `, ${g.period}` : ""}; ${g.scope}; ${M.METHOD[g.method].toLowerCase()})`).join("; ")}.` : ""} First falls on: ${f.first ? M.ACTOR[f.first].label : T.record.unstated}; ends up with: ${f.lands ? M.ACTOR[f.lands].label : T.record.unstated}; ${M.VISIBILITY[f.visibility].label.toLowerCase()} (Common Shade's reading: ${f.reading}) Source: ${f.evidence.sources.map(s => `${s.label} ${s.url}`).join("; ")}`), ""]),
    ...(v.empty.length ? [`${T.channels.none} ${v.empty.join(", ")}. ${T.channels.noneNote}`, ""] : [])].join("\n");
}
module.exports = { body, md, ledgerBody, ledgerMd };
