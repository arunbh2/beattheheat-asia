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
        <p class="sol-caveat"><a href="/heat-economy/data/costs-land.csv" download>Download the records (CSV)</a> · <a href="/heat-economy/data/costs-land.json">JSON, with the role ledger</a></p>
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
// "Work it through" (/heat-economy/work-it-through/): the decision tools, Phase 4. The routes table cites checked flows
// as examples; everything else on the page is the reader's own figures, computed by heat-economy/tools-core.js.
const ROUTES = [
  { id: "budget", label: "A public budget line", needs: "A line in the annual budget of the body that runs the protection, renewed each year", risk: "The public body, and the people who lose the protection if the line is cut", when: "Each budget year", ex: ["f-bkk-public-goods", "f-bkk-plan-cost"] },
  { id: "disaster", label: "Disaster and contingency funds", needs: "Rules that let the fund pay for heat, and a way for local offices to draw on it", risk: "The fund's owner; the money may arrive only once a hazard is declared", when: "Before a season where rules allow, or after an alert", ex: ["f-in-disaster-funds"] },
  { id: "transfer", label: "National funds for local governments", needs: "An application that fits the fund's rules, and capacity to prepare it", risk: "The local government, if the grant ends before the protection does", when: "Grant cycles of a few years", ex: ["f-th-envfund"] },
  { id: "climate", label: "International climate funds", needs: "A project prepared to the fund's standards, often through a national body", risk: "The national government and implementing partners", when: "Project cycles, often slow to start", ex: ["f-bd-health-adaptation", "f-world-adaptation-finance"] },
  { id: "partners", label: "Development partners and NGOs", needs: "A partner whose priorities match, and a plan for what happens when the project ends", risk: "The city or community, when partner money ends", when: "Project by project", ex: ["f-bd-narayanganj"] },
  { id: "social", label: "Social protection", needs: "A programme that reaches the people affected, and a rule that counts heat", risk: "Households, where the programme does not reach them or pays too late", when: "On the programme's schedule, or after a trigger", ex: [], see: ["/social-protection/", "Who could help a household through a hot season"] },
  { id: "insurance", label: "Insurance and pre-arranged payouts", needs: "A trigger that matches the harm, data to measure it, and someone to pay the premium", risk: "People whose losses the trigger does not catch (basis risk)", when: "Days to weeks after a trigger", ex: [], see: ["/paying-when-heat-strikes/", "Paying when heat strikes"] },
  { id: "employer", label: "Employers and buyers", needs: "An agreement on who pays for rest, water and cooling, and checks that it happens", risk: "Workers, where costs are passed down the value chain", when: "In contracts and wages", ex: [], see: ["/heat-economy/who-keeps-it-running/#p-factory-cooling", "Who keeps it running: cooling inside factories"] }
];
function toolsBody(esc) {
  const X = T.tools, F = M.load().public, byId = Object.fromEntries(F.map(f => [f.id, f]));
  const field = (k, l) => `<label class="hx-f"><span>${esc(l)}</span><input name="${esc(k)}" inputmode="decimal" autocomplete="off"></label>`;
  const tool = (id, h, lede, inner) => `<section class="cty-s hx-tool" aria-labelledby="hx-${id}-h"><h2 id="hx-${id}-h">${esc(h)}</h2><p class="he-intro">${esc(lede)}</p>
        <form class="cs-card hx-form" data-tool="${id}" novalidate>${inner}<p class="hx-actions"><button type="button" class="hx-btn" data-clear>${esc(X.clear)}</button></p></form>
        <div class="cs-card hx-out" data-out="${id}"><p class="sol-caveat">${esc(X.limits)}</p></div></section>`;
  const planRow = `<div class="hx-row" data-row>${X.plan.cols.map(([k, l]) => `<label class="hx-f"><span>${esc(l)}</span><input name="${esc(k)}"${k === "once" || k === "yearly" ? ' inputmode="decimal"' : ""} autocomplete="off"></label>`).join("")}</div>`;
  const ex = r => [...r.ex.filter(id => byId[id]).map(id => `<a href="/heat-economy/where-costs-land/#${esc(id)}">${esc(M.placeLabel(byId[id].place))}</a>`), ...(r.see ? [`<a href="${esc(r.see[0])}">${esc(r.see[1])}</a>`] : [])].join("; ") || "No checked example in these records yet";
  return `
      <section class="cty-s"><p class="he-intro">${esc(X.how)}</p><p class="hx-actions"><button type="button" class="hx-btn" data-print hidden>${esc(X.print)}</button></p></section>
      ${tool("rest", X.rest.h, X.rest.lede, X.rest.f.map(([k, l]) => field(k, l)).join(""))}
      ${tool("household", X.household.h, X.household.lede, X.household.f.map(([k, l]) => field(k, l)).join(""))}
      ${tool("plan", X.plan.h, X.plan.lede, planRow.repeat(4) + `<p class="hx-actions"><button type="button" class="hx-btn" data-addrow>${esc(X.addrow)}</button></p>`)}
      ${tool("employer", X.employer.h, X.employer.lede, X.employer.f.map(([k, l]) => field(k, l)).join(""))}
      <section class="cty-s" aria-labelledby="hx-routes-h"><h2 id="hx-routes-h">${esc(X.routes.h)}</h2><p class="he-intro">${esc(X.routes.lede)}</p>
        <div class="fo-tablewrap" role="region" aria-label="${esc(X.routes.h)}" tabindex="0"><table class="fo-table"><thead><tr>${X.routes.cols.map(c => `<th scope="col">${esc(c)}</th>`).join("")}</tr></thead>
        <tbody>${ROUTES.map(r => `<tr id="route-${r.id}"><th scope="row">${esc(r.label)}</th><td>${esc(r.needs)}</td><td>${esc(r.risk)}</td><td>${esc(r.when)}</td><td>${ex(r)}</td></tr>`).join("")}</tbody></table></div>
        <p class="sol-caveat">${esc(T.editorial)} <a href="/heat-economy/who-keeps-it-running/">Who keeps it running</a> · <a href="/heat-economy/where-costs-land/">Where heat's costs land</a></p></section>`;
}
function toolsMd(SITE) {
  const X = T.tools, F = Object.fromEntries(M.load().public.map(f => [f.id, f]));
  return [`## ${X.title}`, "", X.lede, "", `${SITE}/heat-economy/work-it-through/`, "", X.how, "", X.limits, "", `### ${X.routes.h}`, "", X.routes.lede, "",
    ...ROUTES.map(r => `- ${r.label}. Needs: ${r.needs}. Risk if it falls short: ${r.risk}. When money arrives: ${r.when}. Checked example: ${[...r.ex.filter(id => F[id]).map(id => `${M.placeLabel(F[id].place)} (${SITE}/heat-economy/where-costs-land/#${id})`), ...(r.see ? [`${r.see[1]} (${SITE}${r.see[0]})`] : [])].join("; ") || "none in these records yet"}.`), ""].join("\n");
}
// Phase 5: "Where heat's costs land here" on country and city pages (between <!--hx-ctx--> markers, safe to rerun), and
// the open data in /heat-economy/data/ (flows and the role ledger, figures in their frames, never totals)
const COUNTRY_PAGE = { BD: "bangladesh", IN: "india", ID: "indonesia", NP: "nepal", PH: "philippines", LK: "sri-lanka", TH: "thailand" };
const CITY_PAGE = { ahmedabad: ["IN", /ahmedabad/i], bangkok: ["TH", /bangkok/i], bengaluru: ["IN", /bengaluru/i], bhubaneswar: ["IN", /bhubaneswar/i], chattogram: ["BD", /chattogram/i],
  chennai: ["IN", /chennai/i], colombo: ["LK", /colombo/i], delhi: ["IN", /delhi/i], dhaka: ["BD", /dhaka/i], hyderabad: ["IN", /^hyderabad$/i], kathmandu: ["NP", /kathmandu/i],
  kolkata: ["IN", /kolkata/i], mumbai: ["IN", /mumbai/i], singapore: ["SG", /./], jakarta: ["ID", /jakarta/i], manila: ["PH", /manila/i], surabaya: ["ID", /surabaya/i] };
function context(ROOT) {
  const fs = require("fs"), path = require("path"), F = M.load().public, esc = x => String(x).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  const pages = [...Object.entries(COUNTRY_PAGE).map(([c, slug]) => [`countries/${slug}`, F.filter(f => f.place.country === c)]),
    ...Object.entries(CITY_PAGE).map(([slug, [c, re]]) => [`cities/${slug}`, F.filter(f => f.place.country === c && (c === "SG" || (f.place.area && re.test(f.place.area))))])];
  pages.forEach(([slug, list]) => {
    const file = path.join(ROOT, slug, "index.html"); if (!fs.existsSync(file)) return;
    let h = fs.readFileSync(file, "utf8").replace(/\n?\s*<!--hx-ctx-->[\s\S]*?<!--\/hx-ctx-->/, ""); const at = h.lastIndexOf("</main>"); if (at < 0) return;
    const by = Object.keys(M.CHANNEL).map(c => [c, list.filter(f => f.channel === c)]).filter(([, l]) => l.length);
    const inner = list.length ? `<details><summary>${esc(T.here.summary)}: ${by.map(([c, l]) => `${esc(M.CHANNEL[c].label)} (${l.length})`).join(", ")}</summary><ul class="hx-links">${list.map(f => `<li><a href="/heat-economy/where-costs-land/#${esc(f.id)}">${esc(f.evidence.text)}</a></li>`).join("")}</ul></details>` : `<span>${esc(T.here.none)}</span>`;
    const block = `\n  <!--hx-ctx--><section class="container hub" aria-label="${esc(T.here.h)}"><p class="hub-p"><b>${esc(T.here.h)}.</b> ${esc(T.here.lede)}</p>${inner}<p class="sol-caveat">${esc(T.here.note)} <a href="/heat-economy/who-keeps-it-running/">Who keeps it running</a> · <a href="/heat-economy/work-it-through/">Work it through</a></p></section><!--/hx-ctx-->`;
    fs.writeFileSync(file, h.slice(0, at).replace(/\s*$/, "") + block + "\n  " + h.slice(at));
  });
}
function exportData(ROOT) {
  const fs = require("fs"), path = require("path"), F = M.load().public, P = M.protections().public, dir = path.join(ROOT, "heat-economy", "data");
  fs.mkdirSync(dir, { recursive: true });
  const flows = F.map(f => ({ id: f.id, channel: f.channel, channel_label: M.CHANNEL[f.channel].label, place: M.placeLabel(f.place), country: f.place.country, area: f.place.area || null,
    text: f.evidence.text, figures: f.figures || [], method: f.method, first: f.first, lands: f.lands, visibility: f.visibility, reading: f.reading, reading_is: "Common Shade's editorial reading", sources: f.evidence.sources }));
  fs.writeFileSync(path.join(dir, "costs-land.json"), JSON.stringify({ about: T.lede, rules: "Figures keep their sources' frames and are never added together; first, lands, visibility and reading are Common Shade's editorial readings.", flows,
    protections: P.map(p => ({ id: p.id, label: p.label, roles: p.roles, not_applicable: p.na || [], running_payer: p.running_payer, split: p.split, reading: p.reading, evidence: p.ev.map(e => ({ kind: e.kind, id: e.id, text: e.text })) })) }, null, 1) + "\n");
  const cell = v => { const x = String(v == null ? "" : v); return /[",\n\r]/.test(x) ? `"${x.replace(/"/g, '""')}"` : x; };
  const rows = [["id", "channel", "place", "text", "figures", "method", "first falls on", "ends up with", "visibility", "reading (editorial)", "source urls"],
    ...flows.map(f => [f.id, f.channel_label, f.place, f.text, f.figures.map(g => `${g.value} (${g.unit}; ${g.year}; ${g.scope}; ${g.method})`).join(" | "), f.method, f.first, f.lands || "not stated", f.visibility, f.reading, f.sources.map(x => x.url).join(" ")])];
  fs.writeFileSync(path.join(dir, "costs-land.csv"), "\ufeff" + rows.map(r => r.map(cell).join(",")).join("\r\n") + "\r\n");
}
function md(SITE) {
  const m = M.load(), P = m.public, v = M.views(P);
  return [`## ${T.title}`, "", T.lede, "", `${SITE}/heat-economy/where-costs-land/`, "", T.how, "", ...T.limits.map(l => `- ${l}`), "",
    ...v.byChannel.filter(c => c.flows.length).flatMap(c => [`### ${c.label}`, "", ...c.flows.map(f => `- ${M.placeLabel(f.place)}: ${f.evidence.text}${(f.figures || []).length ? ` Figures: ${f.figures.map(g => `${g.value} (${g.unit}; ${g.year}${g.period ? `, ${g.period}` : ""}; ${g.scope}; ${M.METHOD[g.method].toLowerCase()})`).join("; ")}.` : ""} First falls on: ${f.first ? M.ACTOR[f.first].label : T.record.unstated}; ends up with: ${f.lands ? M.ACTOR[f.lands].label : T.record.unstated}; ${M.VISIBILITY[f.visibility].label.toLowerCase()} (Common Shade's reading: ${f.reading}) Source: ${f.evidence.sources.map(s => `${s.label} ${s.url}`).join("; ")}`), ""]),
    ...(v.empty.length ? [`${T.channels.none} ${v.empty.join(", ")}. ${T.channels.noneNote}`, ""] : [])].join("\n");
}
module.exports = { body, md, ledgerBody, ledgerMd, toolsBody, toolsMd, ROUTES, context, exportData, COUNTRY_PAGE, CITY_PAGE };
