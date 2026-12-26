// Common Shade: "When the rains fail" (/when-the-rains-fail/) with its two child pages (making-a-living/, maharashtra/)
// and five printed sheets. Words and made-up examples: rains-fail-text.js. Rules shared with the page script:
// when-the-rains-fail/core.js. Evidence lines: research/2026-12/rains-fail/claims.js, shown only while found() confirms
// their words. Places: data/rains-fail/maharashtra.json (written by research/2026-12/rains-fail/register.js).
//   on()      the switch, data/site/when-the-rains-fail.json. Off, the pages, sheets, links, search entries and the
//             download go at the next build and nothing else changes (tools/nav-data.js drops the menu rows)
//   load()    checks the registry and stops the build, saying what to fix, when an example or a path is broken
//   page()    the three pages (build-pages.js)   sheets()  printed sheets (build-print.js)   md()  llms-full.txt
//   node tools/build-rains-fail.js due [YYYY-MM-DD]   which orders have passed six months, and how to look again
"use strict";
const fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, ".."), T = require("./rains-fail-text.js"), C = require("../when-the-rains-fail/core.js"), K = require("../research/2026-12/rains-fail/claims.js"), G = require("./source-gate.js"), ND = require("./nav-data.js");
const ID = "when-the-rains-fail", REG = path.join(ROOT, "data/rains-fail/maharashtra.json"), CSV = path.join(ROOT, ID, "maharashtra", "places.csv");
const esc = s => String(s == null ? "" : s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const V = () => (fs.readFileSync(path.join(ROOT, "index.html"), "utf8").match(/styles\.css\?v=(\d+)/) || [, "1"])[1];
const on = () => ND.on(ID), fill = (s, o) => s.replace(/\{(\w+)\}/g, (m, k) => k in o ? o[k] : m);
const ext = (u, t) => `<a href="${esc(u)}" target="_blank" rel="noopener noreferrer">${esc(t)}<span class="visually-hidden"> (opens in a new tab)</span></a>`;
const longDate = s => new Date(s + "T00:00:00Z").toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
const src = l => K.source(l.src) || G.get(l.src), ok = k => { const l = K.line(k); return !!l && G.found(l.src, l.terms); };
const keep = keys => keys.filter(ok);

// ---- the registry ----
const TOTAL = () => C.total(T.NORMAL.weeks).mm;
function problems(X) {
  const out = [], n = X.NORMAL, L = X.LINKS.items, ids = new Set(L.map(l => l.id));
  X.SEASONS.forEach(s => { const d = C.departure(s, n); if (d.pct !== 0) out.push(`season ${s.id} doesn't match the normal (${d.pct === null ? d.why : d.pct + "%"}): the page says all three totals are the same`); });
  if (X.SEASONS.map(s => C.drySpells(s.weeks, n.weeks).length).join() !== "0,1") out.push("the steady season needs no dry spell and the broken one exactly one");
  L.forEach((l, i) => { if (i && l.from !== L[i - 1].to) out.push(`the path breaks at ${l.id}: "${l.from}" doesn't follow "${L[i - 1].to}"`); ["how", "scope", "alt"].forEach(k => { if (!l[k]) out.push(`${l.id} has no "${k}"`); }); if (!l.check || l.check.length !== 2) out.push(`${l.id} needs a question and who could answer it`); });
  X.LINKS.reasons.forEach(r => { if (!ids.has(r.link)) out.push(`reason ${r.id} names a link that isn't there (${r.link})`); });
  L.forEach(l => { if (!X.LINKS.reasons.some(r => r.link === l.id)) out.push(`nothing on the list can break ${l.id}`); });
  X.FAMILIES.forEach(f => {
    const s = new Set(f.sources.map(x => x.id)); f.deps.forEach(d => { if (!d.ask) out.push(`${f.id}: ${d.id} doesn't ask whether it happened`); d.on.forEach(o => { if (!s.has(o)) out.push(`${f.id}: ${d.id} leans on "${o}", which isn't one of its sources`); }); });
    X.ROWS.forEach(([k]) => { if (!f.cal[k] || f.cal[k].length !== X.COLS.length) out.push(`${f.id}: row "${k}" needs ${X.COLS.length} cells`); }); if (!f.counter) out.push(`${f.id} has no opposite case`);
  });
  const keys = [...X.LAYERS.items.flatMap(i => i.ev), ...X.KINDS.rows.flatMap(r => r[4]), ...L.flatMap(l => l.ev), ...X.LEV.keys, ...X.COMMONS.qs.flatMap(q => q[2]), ...X.MH.trace.flatMap(t => t.keys), ...X.MH.second.keys];
  keys.forEach(k => { if (!K.line(k)) out.push(`no evidence line called "${k}" in research/2026-12/rains-fail/claims.js`); });
  if (X.TALK.mins.reduce((a, m) => a + m[0], 0) !== 20) out.push("the discussion doesn't add up to 20 minutes");
  return out;
}
// the places: an order whose source line isn't confirmed (or was withdrawn) names nobody, and the page says so
function places(gate = ok, file = REG) {
  const R = JSON.parse(fs.readFileSync(file, "utf8")), oid = new Set(R.orders.map(o => o.id)), bad = [], seen = new Set();
  R.rows.forEach(r => { if (seen.has(r.id)) bad.push(`two rows are called ${r.id}`); seen.add(r.id); if (r.order && !oid.has(r.order)) bad.push(`${r.id} names an order that isn't listed (${r.order})`); if (!["whole", "part", "none"].includes(r.area)) bad.push(`${r.id}: area "${r.area}"`); if ("gw" in r) bad.push(`${r.id}: carries a groundwater figure, and that report is held`); if (!R.districts.some(d => d.name === r.district)) bad.push(`${r.id}: no district ${r.district}`); });
  if (bad.length) throw new Error("rains fail: " + bad.join("; ") + ". Fix research/2026-12/rains-fail/register.js and run it again");
  const orders = R.orders.map(o => Object.assign({}, o, gate(o.line) ? {} : { withdrawn: true }));
  return Object.assign({}, R, { orders, rows: R.rows.map(r => Object.assign({}, r, gate("sched") ? {} : { area: null })) });
}
function load() { const p = problems(T); if (p.length) throw new Error("rains fail: " + p.join("; ") + ". Fix tools/rains-fail-text.js"); return { mh: places() }; }

// ---- pieces ----
const cite = keys => keep(keys).map(k => { const l = K.line(k); return `<p class="wtr-ev">${esc(l.text)} <a href="#ev-${k}">Source and limit</a></p>`; }).join("");
const evList = keys => `<ul class="wtr-evs">${keep([...new Set(keys)]).map(k => { const l = K.line(k), s = src(l); return `<li id="ev-${k}">${esc(l.text)} <span class="wtr-src">About: ${esc(l.place)}. ${T.EV.limit}: ${esc(l.limit)} ${esc(s.kind || "Report")}, ${s.year}. ${ext(s.read || s.url, `${s.publisher}, ${s.title}`)}</span></li>`; }).join("")}</ul>`;
const table = (label, cols, rows, cls = "") => `<div class="wtr-scroll ${cls}" role="region" aria-label="${esc(label)}" tabindex="0"><table><thead><tr>${cols.map(c => `<th scope="col">${esc(c)}</th>`).join("")}</tr></thead><tbody>${rows.map(r => `<tr><th scope="row">${esc(r[0])}</th>${r.slice(1).map(c => `<td>${esc(c)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
const sec = (id, h, inner, lede) => `<section id="${id}" aria-labelledby="${id}-h"><h2 id="${id}-h">${esc(h)}</h2>${lede ? `<p>${esc(lede)}</p>` : ""}${inner}</section>`;
const open = (o, crumb) => `<header class="cs-opening"><p class="cs-eyebrow">${crumb}</p><h1>${esc(o.title)}</h1><p class="cs-lede">${esc(o.lede)}</p></header>`;
const data = (id, o) => `<script type="application/json" id="${id}">${JSON.stringify(o).replace(/</g, "\\u003c")}</script>`;
const script = v => `<script src="/${ID}/core.js?v=${v}" defer></script><script src="/${ID}/guide.js?v=${v}" defer></script>`;
// 17 weekly bars against the normal line; the dry weeks are hatched as well as coloured, so colour never works alone
function bars(s) {
  const W = 340, H = 96, w = W / 17, max = 100, y = v => H - v / max * H, dry = C.drySpells(s.weeks, T.NORMAL.weeks)[0], isDry = i => dry && i + 1 >= dry.from && i + 1 <= dry.to;
  return `<svg viewBox="0 0 ${W} ${H + 18}" role="img" aria-label="${esc(`${s.name}: weekly rain over 17 weeks, ${C.total(s.weeks).mm} mm in all${dry ? `, with almost none in weeks ${dry.from} to ${dry.to}` : ", spread through the season"}.`)}">${s.weeks.map((v, i) => `<rect class="wtr-b" x="${(i * w + 2).toFixed(1)}" y="${y(v).toFixed(1)}" width="${(w - 4).toFixed(1)}" height="${(v / max * H).toFixed(1)}"/>`).join("")}${dry ? `<rect class="wtr-dry" x="${((dry.from - 1) * w).toFixed(1)}" y="0" width="${(dry.weeks * w).toFixed(1)}" height="${H}"/><text x="${((dry.from - 1 + dry.weeks / 2) * w).toFixed(1)}" y="16" text-anchor="middle">dry weeks</text>` : ""}<polyline class="wtr-n" points="${T.NORMAL.weeks.map((v, i) => `${((i + .5) * w).toFixed(1)},${y(v).toFixed(1)}`).join(" ")}"/><line class="wtr-x" x1="0" x2="${W}" y1="${H}" y2="${H}"/><text x="0" y="${H + 14}">June</text><text x="${W}" y="${H + 14}" text-anchor="end">September</text></svg>`;
}
const routes = () => T.ROUTES.items.filter(r => ND.shows(r.u));

// ---- 1. the guide ----
function guide(v) {
  const P = T.PAGE, X = T.TIME, L = T.LINKS, mm = TOTAL(), dry = C.drySpells(T.SEASONS[1].weeks, T.NORMAL.weeks)[0], wic = ND.on("what-is-changing");
  const used = [...T.LAYERS.items.flatMap(i => i.ev), ...T.KINDS.rows.flatMap(r => r[4]), ...T.KINDS.indices, ...L.items.flatMap(l => l.ev)];
  return `<article class="container br wtr" id="wtr">
  ${open(P, `<a href="/understand/">Understand</a> · ${esc(P.eyebrow)}`)}
  <p>${esc(P.open)}</p>
  <p class="wtr-go"><a class="wtr-btn wtr-btn--go" href="#what-changed">${esc(P.go)}</a><a class="wtr-btn" href="${wic ? "/what-is-changing/" : "#ask"}">${esc(P.ask)}</a><a class="wtr-btn" href="/plan/field-check/">${esc(P.field)}</a></p>${(l => l.length ? `
  <p class="wtr-know">${esc(P.know)} ${l.map(([u, t]) => `<a href="${u}">${esc(t)}</a>`).join(" · ")}</p>` : "")(P.straight.filter(x => ND.shows(x[0])))}
  ${sec("what-changed", T.LAYERS.h, `<ol class="wtr-layers">${T.LAYERS.items.map(i => `<li><h3>${esc(i.h)}</h3><p>${esc(i.t)}</p><p class="wtr-src"><b>Its clock:</b> ${esc(i.clock)}. <b>Look at:</b> ${esc(i.look)}</p>${cite(i.ev)}</li>`).join("")}</ol><p>${esc(T.LAYERS.then)}</p>`, T.LAYERS.lede)}
  ${sec("seasons", X.h, `<div class="wtr-two">${T.SEASONS.map(s => `<figure data-id="${s.id}"><figcaption><h3>${esc(s.name)}</h3><p>${esc(s.say)} <b>${C.total(s.weeks).mm} mm in all.</b></p></figcaption>${bars(s)}</figure>`).join("")}</div>
    <p class="wtr-src">Bars are rain each week. The line is the made-up normal.</p>
    <p>${esc(fill(X.sum, { mm }))} ${esc(fill(X.spell, dry))}</p>
    <ol class="wtr-steps">${X.steps.map(([h, w, a, b, q]) => `<li><h3>${esc(h)} <span>${esc(w)}</span></h3><dl><div><dt>${esc(T.SEASONS[0].name)}</dt><dd>${esc(a)}</dd></div><div><dt>${esc(T.SEASONS[1].name)}</dt><dd>${esc(b)}</dd></div></dl><p><b>Ask:</b> ${esc(q)}</p></li>`).join("")}</ol>
    <h3 id="tell">${esc(X.pickH)}</h3><p>${esc(X.pick)}</p><div class="wtr-pick" id="wtr-pick">${X.checks.map(([id, t, r, why]) => `<details data-r="${r}"><summary>${esc(t)}</summary><p><b>${esc({ yes: X.yes, no: X.no, part: X.part }[r])}</b> ${esc(fill(why, { mm }))}</p></details>`).join("")}</div>
    <p class="wtr-src">${esc(X.not)}</p><p><a href="/print/${T.SHEETS.season.slug}/">Print the season sheet</a></p>`, X.lede)}
  ${sec("links", L.h, `<fieldset class="wtr-said" id="wtr-said" hidden><legend>${esc(L.askH)}</legend>${L.reasons.map(r => `<label><input autocomplete="off" type="checkbox" value="${r.id}"><span>${esc(r.t)}</span></label>`).join("")}<button type="button" class="wtr-btn" id="wtr-clear">${esc(L.clear)}</button></fieldset>
    <p class="wtr-status" id="wtr-said-st" role="status"></p>
    <ol class="wtr-chain" id="wtr-chain">${L.items.map(l => `<li id="link-${l.id}" data-s="may"><p class="wtr-state">${esc(L.states.may)}</p><h3>${esc(l.from)} <span aria-hidden="true">→</span><span class="visually-hidden">to</span> ${esc(l.to.charAt(0).toLowerCase() + l.to.slice(1))}</h3><p>${esc(l.how)}</p><p><b>Another reason it could happen:</b> ${esc(l.alt)}</p><details class="wtr-fold"><summary>What to check, and what studies say</summary><p><b>Ask:</b> ${esc(l.check[0])} <span class="wtr-src">Who could answer: ${esc(l.check[1].charAt(0).toLowerCase() + l.check[1].slice(1))}.</span></p><p><b>Where it applies:</b> ${esc(l.scope)}</p><p><b>It doesn’t follow if:</b> ${L.reasons.filter(r => r.link === l.id).map(r => esc(r.t.charAt(0).toLowerCase() + r.t.slice(1))).join("; or ")}.</p>${cite(l.ev)}</details></li>`).join("")}</ol>`, L.lede)}
  ${sec("rain-back", T.LAST.h, `<div class="wtr-two"><div><h3>May be gone</h3><ul>${T.LAST.items.filter(i => !i.lasts).map(i => `<li>${esc(i.t)}</li>`).join("")}</ul></div><div><h3>May still be here</h3><ul>${C.lasting(T.LAST.items, true).map(i => `<li>${esc(i.t)}</li>`).join("")}</ul></div></div><p>${esc(T.LAST.p)}</p>`, T.LAST.lede)}
  ${sec("village", T.VILLAGE.h, `<ol class="wtr-steps">${T.VILLAGE.rows.map(([id, a, b, c, d]) => `<li id="${id}"><h3>${esc(a)}</h3><p>${esc(b)}</p><dl><div><dt>${esc(T.VILLAGE.cols[2])}</dt><dd>${esc(c)}</dd></div><div><dt>${esc(T.VILLAGE.cols[3])}</dt><dd>${esc(d)}</dd></div></dl></li>`).join("")}</ol>`, T.VILLAGE.lede)}
  ${sec("kinds", T.KINDS.h, `${table(T.KINDS.h, T.KINDS.cols, T.KINDS.rows.map(r => r.slice(1, 4)))}<p><b>${esc(T.KINDS.one)}</b></p><h3>Where heat comes in</h3><p>${esc(T.KINDS.heat)}</p>`, T.KINDS.lede)}
  ${sec("ask", T.ASK.h, `<ol>${T.ASK.qs.map(([q, w]) => `<li><b>${esc(q)}</b> ${esc(w)}</li>`).join("")}</ol>${wic ? `<p>${esc(T.ASK.wic)} <a href="/what-is-changing/">${esc(T.ASK.wicL)}</a>. ${esc(T.ASK.wicW)}${ND.on("will-it-work-here") ? ` Or <a href="/what-is-changing/#season">read the dry-season questions aloud</a>, with nothing to fill in.` : ""}</p>` : ""}`, T.ASK.lede)}
  ${sec("next", T.ROUTES.h, `<ul class="wtr-routes">${routes().map(r => `<li><a href="${r.u}">${esc(r.t)}</a><br>${esc(r.p)}</li>`).join("")}</ul>`)}
  ${sec("evidence", T.EV.h, `${evList(used)}<h3>${esc(T.EV.gapsH)}</h3><ul>${T.EV.gaps.map(g => `<li>${esc(g)}</li>`).join("")}</ul>`, T.EV.lede)}
  ${data("wtr-data", { links: L.items.map(l => ({ id: l.id })), reasons: L.reasons.map(r => ({ id: r.id, link: r.link })), states: L.states, allGone: L.allGone })}
</article>${script(v)}`;
}

// ---- 2. making a living ----
const colName = c => c.join(" and ");
const calTable = f => `<div class="wtr-scroll wtr-cal" role="region" aria-label="${esc(f.name)}: the year" tabindex="0"><table><thead><tr><th scope="col">What</th>${T.COLS.map((c, i) => `<th scope="col" data-c="${i}">${esc(colName(c))}</th>`).join("")}</tr></thead><tbody>${T.ROWS.map(([k, n]) => `<tr><th scope="row">${esc(n)}</th>${f.cal[k].map((x, i) => `<td data-c="${i}"${x === T.NT ? ' class="wtr-nt"' : ""}>${esc(x)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
function family(f) {
  const N = T.LIVING, name = id => f.sources.find(s => s.id === id).t, lc = s => s.charAt(0).toLowerCase() + s.slice(1);
  return `<section class="wtr-fam" id="${f.id}" aria-labelledby="${f.id}-h"><h3 id="${f.id}-h">${esc(f.name)}</h3><p>${esc(f.who)} <b>Made up.</b></p>${calTable(f)}<p class="wtr-src">${esc(N.notToldP)}</p>
    <h4>${esc(N.leanH)}</h4><p class="wtr-js" hidden>${esc(N.leanLede)}</p>
    <ul class="wtr-deps">${f.deps.map(d => `<li data-dep="${d.id}"><p><b>${esc(d.t)}</b> <span class="wtr-src">${esc(d.on.map(o => name(o)).map((x, i) => i ? lc(x) : x).join(", "))}</span></p><p>${esc(d.ask)}</p><p class="wtr-js wtr-yn" hidden role="group" aria-label="${esc(d.t)}: did it happen?">${[["yes", N.yes], ["no", N.no], ["dk", N.dk]].map(([m, t]) => `<button type="button" class="wtr-chip" data-m="${m}" aria-pressed="false">${esc(t)}</button>`).join("")}</p></li>`).join("")}</ul>
    <div class="wtr-lean" data-lean aria-live="polite">${leanHtml(f, {})}</div>
    <p><b>The opposite case.</b> ${esc(f.counter)}</p>
    <h4>${esc(N.ownH)}</h4><p>${esc(N.ownLede)}</p>${table(f.name + ": " + N.ownH, N.ownCols, f.own)}
    <p><b>Whose account is missing?</b> ${esc(f.miss)}</p></section>`;
}
function leanHtml(f, marks) { const N = T.LIVING, r = C.leaning(f, marks).shared; return r.length ? `<p><b>${esc(N.two)}</b></p><ul>${r.map(d => `<li>${esc(f.deps.find(x => x.id === d.id).t)}: ${esc(d.on.map(o => f.sources.find(s => s.id === o).t.toLowerCase()).join(", "))}</li>`).join("")}</ul>` : `<p>${esc(N.none)}</p>`; }
const talkList = () => `<ol class="wtr-talk">${T.TALK.mins.map(([m, h, p]) => `<li><b>${esc(h)}</b> <span class="wtr-src">${m} minutes</span><br>${esc(p)}</li>`).join("")}</ol>`;
function living(v) {
  const N = T.LIVING;
  return `<article class="container br wtr" id="wtr">
  ${open(N, `<a href="${T.URL}">${esc(N.eyebrow)}</a>`)}
  <p>${esc(N.open)}</p><p class="wtr-src">${esc(N.not)}</p>
  ${sec("calendar", N.calH, `<div class="wtr-ctl wtr-js" hidden><label>${esc(N.famL)} <select autocomplete="off" id="wtr-fam">${T.FAMILIES.map(f => `<option value="${f.id}">${esc(f.name)}</option>`).join("")}</select></label><label>${esc(N.start)} <select autocomplete="off" id="wtr-start">${T.COLS.map((c, i) => `<option value="${i}">${esc(T.MONTHS.find(m => m.startsWith(c[0])))}</option>`).join("")}</select></label></div>
    ${T.FAMILIES.map(family).join("")}
    <p class="wtr-go wtr-js" hidden><button type="button" class="wtr-btn" id="wtr-undo">${esc(N.undo)}</button><button type="button" class="wtr-btn" id="wtr-copy">${esc(N.copy)}</button><button type="button" class="wtr-btn" id="wtr-print">${esc(N.print)}</button></p><p class="wtr-status" id="wtr-st" role="status"></p>
    <p><a href="/print/${T.SHEETS.blank.slug}/">Print a blank calendar</a> or <a href="/print/${T.SHEETS.example.slug}/">see one filled in</a>.</p>`, N.calLede)}
  ${sec("talk", T.TALK.h, `${talkList()}<h3>${esc(T.TALK.missH)}</h3><ul>${T.TALK.miss.map(m => `<li>${esc(m)}</li>`).join("")}</ul><h3>${esc(T.TALK.altH)}</h3><ul>${T.TALK.alt.map(m => `<li>${esc(m)}</li>`).join("")}</ul><p><a href="/print/${T.SHEETS.talk.slug}/">Print the discussion guide</a></p>`, T.TALK.lede)}
  ${sec("commons", T.COMMONS.h, `<ul>${T.COMMONS.qs.map(([q, a, k]) => `<li><b>${esc(q)}</b> ${esc(a)}${cite(k)}</li>`).join("")}</ul><p>${esc(T.COMMONS.care)}</p>`, T.COMMONS.lede)}
  ${sec("next", T.ROUTES.h, `<ul class="wtr-routes"><li><a href="${T.URL}">${esc(T.PAGE.title)}</a><br>${esc("Follow one season, link by link.")}</li>${routes().filter(r => r.u !== N.url).map(r => `<li><a href="${r.u}">${esc(r.t)}</a><br>${esc(r.p)}</li>`).join("")}${ND.on("what-is-changing") ? `<li><a href="/what-is-changing/">What is changing for you?</a><br>For one person, about their own home. ${esc(T.ASK.wicW)}</li>` : ""}</ul>`)}
  ${sec("evidence", T.LEV.h, `${evList([...T.LEV.keys, ...T.COMMONS.qs.flatMap(q => q[2])])}<h3>${esc(T.LEV.gapsH)}</h3><ul>${T.LEV.gaps.map(g => `<li>${esc(g)}</li>`).join("")}</ul>`)}
  ${data("wtr-living", { cols: T.COLS.length, ui: { none: N.none, two: N.two, copied: N.copied, copyNo: N.copyNo, title: N.title, made: "Made up. Nothing here is about a real family.", ask: "Worth asking" }, families: T.FAMILIES.map(f => ({ id: f.id, name: f.name, sources: f.sources, deps: f.deps })) })}
</article>${script(v)}`;
}

// ---- 3. Maharashtra ----
const stText = (row, D, asOf) => { const M = T.MH, s = C.standing(row, D.orders, asOf, D.months), o = s.order && D.orders.find(x => x.id === s.order); return { s: s.state, t: fill(M.st[s.state], { date: o ? longDate(o.date) : "" }) }; };
const areaText = r => r.area ? T.MH.area[r.area] : "Not available";
function maha(v, D) {
  const M = T.MH, asOf = D.read, live = D.orders.filter(o => !o.withdrawn);
  const tr = r => { const s = stText(r, D, asOf); return `<tr id="${r.id}" data-o="${r.order || ""}" data-a="${r.area || ""}"${r.also.length ? ` data-q="${esc(r.also.join(" "))}"` : ""}><th scope="row">${esc(r.name)}</th><td data-s="${s.s}">${esc(s.t)}</td><td>${esc(areaText(r))}</td></tr>`; };
  const three = (t) => `<dl class="wtr-three"><div><dt>${esc(M.says[0])}</dt><dd>${esc(t.says)}</dd></div><div><dt>${esc(M.says[1])}</dt><dd>${esc(t.unk)}</dd></div><div><dt>${esc(M.says[2])}</dt><dd>${esc(t.who)}</dd></div></dl>`;
  const trace = M.trace.filter(t => t.keys.every(ok)), used = [...live.map(o => o.line), "validity", "gwState", "sched", ...trace.flatMap(t => t.keys), ...M.second.keys, "pvtg", "fraNot"];
  return `<article class="container br wtr" id="wtr">
  ${open(M, `<a href="${T.URL}">${esc(M.eyebrow)}</a>`)}
  <p>${esc(M.open)}</p><p><b>${esc(M.not)}</b></p>
  ${sec("look-up", M.tabH, `<form class="wtr-ctl wtr-js" id="wtr-f" hidden><label>${esc(M.f.q)} <input type="search" id="wtr-q" autocomplete="off"></label><label>${esc(M.f.d)} <select autocomplete="off" id="wtr-d"><option value="">${esc(M.f.all)}</option>${D.districts.map(d => `<option>${esc(d.name)}</option>`).join("")}</select></label><label>${esc(M.f.ask)} <select autocomplete="off" id="wtr-ask">${M.asks.map(([k, t]) => `<option value="${k}">${esc(t)}</option>`).join("")}</select></label><label>${esc(M.f.date)} <input autocomplete="off" type="date" id="wtr-date" value="${asOf}"></label><label>${esc(M.f.s)} <select autocomplete="off" id="wtr-s"><option value="">${esc(M.f.sAll)}</option>${["named", "old", "none"].map(k => `<option value="${k}">${esc(M.stF[k])}</option>`).join("")}</select></label><label>${esc(M.f.area)} <select autocomplete="off" id="wtr-a"><option value="">${esc(M.f.sAll)}</option>${["whole", "part", "none"].map(k => `<option value="${k}">${esc(M.area[k])}</option>`).join("")}</select></label><button type="reset" class="wtr-btn">${esc(M.clear)}</button></form>
    <p class="wtr-status" id="wtr-n" role="status">As on ${longDate(asOf)}.</p>
    <div id="wtr-tab">${D.districts.map(d => `<details class="wtr-fold" data-d="${esc(d.name)}"><summary>${esc(d.name)} <span class="wtr-src" data-n>${D.rows.filter(r => r.district === d.name).length} talukas</span></summary><div class="wtr-scroll" role="region" aria-label="${esc(d.name)} talukas" tabindex="0"><table><thead><tr>${M.cols.map(c => `<th scope="col">${esc(c)}</th>`).join("")}</tr></thead><tbody>${D.rows.filter(r => r.district === d.name).map(tr).join("")}</tbody></table></div></details>`).join("")}</div>
    <p id="wtr-empty" hidden>${esc(M.empty)}</p>
    <dl class="wtr-three"><div><dt>${esc(M.says[0])}</dt><dd>Which talukas an order names, and where a legal area applies.</dd></div><div><dt>${esc(M.says[1])}</dt><dd>How any one village or family is doing, whether help arrived, and what orders we haven’t found would add.</dd></div><div><dt>${esc(M.says[2])}</dt><dd>The taluka office, the village assembly, and the people who fetch water and keep animals there.</dd></div></dl>`, M.tabLede)}
  ${ok("gwState") ? sec("groundwater", M.gwH, `<p>${esc(M.gwP)}</p>${cite(["gwState"])}<p>${M.gwLink}</p>`) : ""}
  ${sec("orders", M.ordH, `<ol class="wtr-orders">${D.orders.map(o => o.withdrawn ? `<li><b>${longDate(o.date)}.</b> We’re checking this order again, so nothing in the table rests on it.</li>` : `<li><b>${longDate(o.date)}.</b> ${esc(K.line(o.line).text)} <a href="#ev-${o.line}">Source and limit</a></li>`).join("")}</ol><p>${esc(fill(M.ordMiss, { list: D.notRead.length > 1 ? D.notRead.slice(0, -1).join(", ") + " and " + D.notRead.slice(-1) : D.notRead.join("") }))}</p><p>${esc(M.ordNote)}</p>${cite(["validity"])}`, M.ordLede)}
  ${sec("names", M.same.h, `<ul>${M.same.items.map(i => `<li>${esc(i)}</li>`).join("")}</ul>`)}
  ${sec("five-maps", M.relH, table(M.relH, M.relCols, M.rel), M.relLede)}
  ${sec("satpura", M.traceH, `${trace.map(t => `<h3>${esc(t.h)}</h3>${three(t)}`).join("")}${M.second.keys.every(ok) ? `<h3>${esc(M.second.h)}</h3><p>${esc(M.second.p)}</p>` : ""}`, M.traceLede)}
  ${sec("enquiry", M.enqH, `<ul>${M.enq.map(i => `<li>${esc(i)}</li>`).join("")}</ul><p><a href="/print/${T.SHEETS.place.slug}/">Print the place enquiry</a> · <a href="/cities/land-water-and-heat/">Land, water and heat: prepare a field brief</a></p>`)}
  ${sec("download", M.dataH, `<p>${esc(M.dataP)}</p><p><a href="/${ID}/maharashtra/places.csv" download>Download the table (CSV)</a></p>${table("What each column means", ["Column", "What it means"], DICT)}<h3>${esc(M.keepH)}</h3><p>${esc(M.keepP)}</p>`)}
  ${sec("evidence", T.EV.h, evList(used))}
  ${data("wtr-mh", { months: D.months, all: D.rows.length, orders: D.orders.map(o => ({ id: o.id, date: o.date, withdrawn: o.withdrawn })), st: M.st, count: M.count, note: Object.fromEntries(M.asks.map(([k, , n]) => [k, n])) })}
</article>${script(v)}`;
}
const COLS = ["place_id", "taluka", "other_names", "district", "census_2011_district_code", "lgd_code", "unit", "period", "source_id", "drought_order_date", "status_ends_unless_renewed", "drought_order_url", "status_on_read_date", "scheduled_area", "read_date", "limit", "evidence_needed_locally"];
const DICT = [["place_id", "Our own id for the row. It isn’t a government code."], ["taluka, other_names, district", "Names as the orders give them, in English spelling, with other spellings met."], ["census_2011_district_code", "The district’s code in the 2011 census. Empty for Palghar, which was part of Thane then."], ["lgd_code", "The government’s local directory code. Not recorded: see above."], ["unit", "What the row describes: a taluka as the 2026 orders draw it. Some talukas share a name with a town or a district; the row is never the town."], ["period", "The season the orders are about. It isn’t a forecast for the next one."], ["source_id", "Our id for the order, the same one as in the source list."], ["drought_order_date, drought_order_url", "The first order we read that names the taluka. Empty means none of the orders we read names it, never “no drought”."], ["status_ends_unless_renewed", "Six months after the order, the longest a declaration lasts under the national manual."], ["status_on_read_date", "named, old or not_verified, on the date in read_date."], ["scheduled_area", "whole, part or none, from the national list. A legal area, not a measure of need."], ["read_date", "The day we last read the orders."], ["limit", "What the row doesn’t show."], ["evidence_needed_locally", "What this table can’t tell you."]];
const csv = D => C.csv(COLS, D.rows.map(r => { const s = C.standing(r, D.orders, D.read, D.months), o = s.order && D.orders.find(x => x.id === s.order), d = D.districts.find(x => x.name === r.district); return { place_id: r.id, taluka: r.name, other_names: r.also.join("; "), district: r.district, census_2011_district_code: d.census2011, lgd_code: "not recorded", unit: "taluka, 2026 orders", period: "kharif 2026", source_id: o ? o.src : "", limit: o ? "Names the taluka, not its villages or households" : "No order read names it; other orders may", drought_order_date: o ? o.date : "", status_ends_unless_renewed: s.until || "", drought_order_url: o ? K.source(o.src).url : "", status_on_read_date: s.state === "none" ? "not_verified" : s.state, scheduled_area: r.area || "", read_date: D.read, evidence_needed_locally: "Which villages were affected and whether listed measures arrived" }; }));

function page({ page: pg, write }) {
  const subs = [["", T.PAGE], ["/making-a-living", T.LIVING], ["/maharashtra", T.MH]];
  if (!on()) {   // only what this builder wrote goes; the scripts stay, unlinked
    subs.forEach(([s]) => ["index.html", "index.md"].forEach(f => fs.rmSync(path.join(ROOT, ID + s, f), { force: true }))); fs.rmSync(CSV, { force: true });
    Object.values(T.SHEETS).forEach(s => fs.rmSync(path.join(ROOT, "print", s.slug), { recursive: true, force: true }));
    return console.log("when the rains fail: switched off in data/site/when-the-rains-fail.json; its pages, sheets and download are not published");
  }
  const D = load().mh, v = V(), head = `<link rel="stylesheet" href="/a-livable-future/wb-heat.css?v=${v}"><link rel="stylesheet" href="/${ID}/guide.css?v=${v}">`, body = [guide(v), living(v), maha(v, D)];
  subs.forEach(([s, P], i) => write(ID + s, pg(ID + s, P.title, P.desc, body[i], head)));
  fs.writeFileSync(CSV, csv(D));
  const held = K.LINES.filter(l => !ok(l.key)).map(l => l.key);
  console.log(`when the rains fail: ${T.LINKS.items.length} links, ${T.FAMILIES.length} made-up families, ${D.rows.length} talukas in ${D.districts.length} districts, ${K.LINES.length - held.length} evidence lines${held.length ? `; held: ${held.join(", ")}` : ""}`);
}

// ---- the sheets ----
const row = (q, inner = "") => `<div style="break-inside:avoid;border-top:1px solid #C9CDD2;padding:3px 0"><b>${esc(q)}</b>${inner}</div>`, gap = h => `<div style="height:${h}px"></div>`;
const grid = (cols, rows, h) => `<table style="width:100%;border-collapse:collapse;table-layout:fixed;font-size:.86em"><thead><tr>${cols.map(c => `<th style="border:1px solid #C9CDD2;padding:3px;text-align:left">${esc(c)}</th>`).join("")}</tr></thead><tbody>${rows.map(r => `<tr>${r.map((c, i) => `<${i ? "td" : "th"} style="border:1px solid #C9CDD2;padding:3px;text-align:left;vertical-align:top;height:${h}px;overflow-wrap:anywhere">${esc(c)}</${i ? "td" : "th"}>`).join("")}</tr>`).join("")}</tbody></table>`;
const NOTE = "<p>Leave names, exact places and what people earn off this sheet. Anyone can pass.</p>";
function sheets() {
  if (!on()) return [];
  const S = T.SHEETS, L = T.LIVING, ex = T.FAMILIES[0], blankCols = ["What", "Season:", "Season:", "Season:", "Season:", "Season:", "Season:"];
  const season = NOTE + grid(["When", "What was seen, and on what date", "What else might explain it", "Who could check"], T.TIME.steps.map(s => [`${s[0]}. ${s[4]}`, "", "", ""]), 74) + row("What has come back since the rain, and what hasn’t?", gap(44)) + row("One thing to find out, who could answer, and when to look again", gap(40)) + `<p>${esc(T.KINDS.one)}</p>`;
  const blank = NOTE + grid(blankCols, T.ROWS.map(r => [r[1], "", "", "", "", "", ""]), 58) + row("Two sources that lean on the same thing: a well, a buyer, one person’s time. Did it really happen here?", gap(50)) + row("When was selling, or going away, a good plan?", gap(34)) + grid(L.ownCols, [["", "", "", "", "", ""], ["", "", "", "", "", ""]], 34) + row("Whose account is missing?", gap(26));
  const lean = C.leaning(ex, { rain: "no" }), nm = id => ex.sources.find(s => s.id === id).t.toLowerCase();
  const example = `<p><b>Made up.</b> ${esc(ex.name)}. ${esc(ex.who)}</p>` + grid(["What", ...T.COLS.map(colName)], T.ROWS.map(([k, n]) => [n, ...ex.cal[k]]), 30) + row("What leans on the same thing?", `<div>${esc(ex.deps[0].t)}: crossed out. The group said the neighbours’ work didn’t drop that season.</div>` + lean.shared.map(d => `<div>${esc(ex.deps.find(x => x.id === d.id).t)}: ${esc(d.on.map(nm).join(", "))}. Kept.</div>`).join("")) + row("The opposite case", ` ${esc(ex.counter)}`) + grid(L.ownCols, ex.own, 30) + row("Whose account is missing?", ` ${esc(ex.miss)}`) + `<p>${esc(L.notToldP)}</p>`;
  const talk = T.TALK.mins.map(([m, h, p]) => row(`${h} (${m} minutes)`, ` ${esc(p)}`)).join("") + `<h2>${esc(T.TALK.missH)}</h2><p>${T.TALK.miss.map(m => `<span style="display:inline-block;margin-right:3mm">☐ ${esc(m)}</span>`).join(" ")}</p><h2>${esc(T.TALK.altH)}</h2><ul>${T.TALK.alt.map(a => `<li>${esc(a)}</li>`).join("")}</ul>`;
  const place = `<p>Keep family names, small settlements and photos of people off this sheet.</p>` + grid(["Place and unit (village, taluka, watershed)", "The asset (tank, well, store)", "Date of this visit"], [["", "", ""]], 34) + `<h2>What records say</h2>` + grid(["Fact", "Source", "Its date", "Period and area it covers"], [["", "", "", ""], ["", "", "", ""], ["", "", "", ""]], 28) + `<h2>What to ask there</h2>` + [["Who runs it, and who does when they’re away?", 24], ["Who uses it, near and far, and who is turned away?", 28], ["Downstream users: who else depends on this water?", 24], ["What does it cost each year, and who paid last year?", 24], ["Seen working today? If not, when did it last work?", 24], ["When did it last stop, for how long, and what did people do?", 28], ["What remains unknown, and who could check?", 30]].map(([q, h]) => row(q, gap(h))).join("") + `<p>Do not assume a past declaration remains active. A blank is “not found”, never “no”.</p>`;
  return [["season", season, T.URL + "#seasons"], ["blank", blank, L.url], ["example", example, L.url + "#" + ex.id], ["talk", talk, L.url + "#talk"], ["place", place, T.MH.url + "#enquiry"]].map(([k, body, live]) => Object.assign({ body, live, kind: k === "place" ? T.MH.eyebrow : T.PAGE.title }, S[k]));
}
function md(site) {
  if (!on()) return "";
  const D = load().mh, li = keys => keep([...new Set(keys)]).map(k => { const l = K.line(k), s = src(l); return `- ${l.text} About: ${l.place}. Limit: ${l.limit} (${s.publisher}, ${s.year}: ${s.url})`; }).join("\n");
  return `## ${T.PAGE.title}\n\n${T.PAGE.lede} ${T.PAGE.open}\n\nPages: ${site}${T.URL} · ${site}${T.LIVING.url} · ${site}${T.MH.url}\nSheets: ${Object.values(T.SHEETS).map(s => `${site}/print/${s.slug}/`).join(" · ")}\n\nThe seasons, families and village in the examples are made up.\n\n### ${T.LAYERS.h}\n\n${T.LAYERS.items.map(i => `- ${i.h}: ${i.t} Look at: ${i.look}`).join("\n")}\n\n${T.LAYERS.then} ${T.KINDS.one}\n\n### ${T.KINDS.h}\n\n${T.KINDS.rows.map(r => `- ${r[1]}: ${r[2]}. It can’t tell you: ${r[3].charAt(0).toLowerCase() + r[3].slice(1)}.`).join("\n")}\n\n${T.KINDS.heat}\n\n### ${T.LINKS.h}\n\n${T.LINKS.items.map(l => `- ${l.from} to ${l.to.charAt(0).toLowerCase() + l.to.slice(1)}: ${l.how} Another reason: ${l.alt} Ask: ${l.check[0]}`).join("\n")}\n\n### ${T.LIVING.title}\n\n${T.LIVING.open} ${T.LIVING.not}\n\n### ${T.MH.title}\n\n${T.MH.open} ${T.MH.not} ${fill(T.MH.ordMiss, { list: D.notRead.join(", ") })} Table: ${site}/${ID}/maharashtra/places.csv\n\n### ${T.EV.h}\n\n${li(K.LINES.map(l => l.key))}\n\n${T.EV.gapsH}:\n${T.EV.gaps.concat(T.LEV.gaps).map(g => `- ${g}`).join("\n")}\n`;
}
module.exports = { on, load, problems, places, page, sheets, md, csv, stText, COLS, DICT, ok, ID, bars, leanHtml };
if (require.main === module) {
  const [cmd, d] = process.argv.slice(2), asOf = d || new Date().toISOString().slice(0, 10);
  if (cmd !== "due" || C.day(asOf) === null) { console.log("usage: node tools/build-rains-fail.js due [YYYY-MM-DD]"); process.exit(1); }
  const D = places();
  D.orders.forEach(o => { const u = C.addMonths(o.date, D.months), n = D.rows.filter(r => r.order === o.id).length; console.log(`${o.id}  ${o.date}  ${o.withdrawn ? "source held: names nobody" : asOf < u ? `current until ${u}` : `passed on ${u}: ${n} rows now read as history`}`); });
  console.log(`To look again: run verify-sources.yml with month 2026-12-rains-fail and recheck set to a source id. For a new, corrected or replaced order, stage it in research/2026-12/rains-fail/claims.js, add it to register.js there and run it; earlier orders stay.`);
}
